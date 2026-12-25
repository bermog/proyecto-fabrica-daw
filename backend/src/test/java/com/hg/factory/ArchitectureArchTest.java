package com.hg.factory;

import static com.tngtech.archunit.base.DescribedPredicate.describe;
import static com.tngtech.archunit.base.DescribedPredicate.not;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.ENUMS;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.methods;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.tngtech.archunit.core.domain.Dependency;
import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaField;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchCondition;
import com.tngtech.archunit.lang.ConditionEvents;
import com.tngtech.archunit.lang.SimpleConditionEvent;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mapstruct.Mapper;
import org.springframework.core.annotation.Order;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.lang.annotation.Annotation;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class ArchitectureArchTest {

    static final JavaClasses clases =
            new ClassFileImporter()
                    .withImportOption(new ImportOption.DoNotIncludeTests())
                    .importPackages("com.hg.factory");

    private static final String CONTROLLER = "..internal.controller..";
    private static final String APPLICATION = "..internal.application..";
    private static final String DOMAIN = "..internal.domain..";
    private static final String DOMAIN_MODEL = "..internal.domain.model..";

    private static final Pattern MODULE = Pattern.compile("^com\\.hg\\.factory\\.(\\w+)(\\..*)?$");
    private static final Pattern MODULE_ROOT = Pattern.compile("^com\\.hg\\.factory\\.(?!shared$)\\w+$");
    private static final Pattern PUBLIC_DTO = Pattern.compile("^com\\.hg\\.factory\\.(\\w+)\\.dto(\\..*)?$");
    private static final Pattern CAN_USE_OTHER_MODULES_DTOS =
            Pattern.compile("^com\\.hg\\.factory\\.\\w+\\.internal\\.application\\.(usecase|mapper)(\\..*)?$");
    private static final List<Class<? extends Annotation>> JPA_RELATIONS =
            List.of(ManyToOne.class, OneToMany.class, OneToOne.class, ManyToMany.class);

    @Nested
    @DisplayName("modules")
    class Modules {

        @Test
        @DisplayName("Modules respect their dependencies")
        void modulesRespectTheirDependencies() {
            ApplicationModules.of(FabricaApplication.class).verify();
        }

        @Test
        @DisplayName("No JPA relations between modules")
        void noJpaRelationsBetweenModules() {
            fields().that()
                    .areDeclaredInClassesThat()
                    .areAnnotatedWith(Entity.class)
                    .should(notRelateToEntitiesOfOtherModules())
                    .because("a module keeps the key of another module, never a JPA relation (ADR-04)")
                    .check(clases);
        }
    }

    @Nested
    @DisplayName("layers")
    class Layers {

        @Test
        @DisplayName("Controller does not use domain models")
        void controllerDoesNotUseDomainModels() {
            noClasses()
                    .that()
                    .resideInAPackage(CONTROLLER)
                    .should()
                    .dependOnClassesThat(resideInAPackage(DOMAIN_MODEL).and(not(ENUMS)))
                    .because("controller works only with DTOs (ADR-12); enums are allowed")
                    .check(clases);
        }

        @Test
        @DisplayName("Application and domain do not use adapters")
        void applicationAndDomainDoNotUseAdapters() {
            noClasses()
                    .that()
                    .resideInAnyPackage(APPLICATION, DOMAIN)
                    .should()
                    .dependOnClassesThat()
                    .resideInAnyPackage(
                            CONTROLLER,
                            "..internal.persistence..",
                            "..internal.client..",
                            "..internal.messaging..",
                            "..internal.storage..")
                    .because(
                            "each adapter translates its own DTOs, so application and domain do not know them (ADR-12)")
                    .check(clases);
        }

        @Test
        @DisplayName("Domain does not use other layers")
        void domainDoesNotUseOtherLayers() {
            noClasses()
                    .that()
                    .resideInAPackage(DOMAIN)
                    .should()
                    .dependOnClassesThat()
                    .resideInAnyPackage(
                            APPLICATION,
                            CONTROLLER,
                            "..internal.persistence..",
                            "..internal.messaging..",
                            "..internal.client..",
                            "..internal.storage..",
                            "..internal.security..")
                    .because("domain is the center: the other layers depend on it, not the other way round (ADR-13)")
                    .check(clases);
        }

        @Test
        @DisplayName("Domain does not use JPA")
        void domainDoesNotUseJpa() {
            noClasses()
                    .that()
                    .resideInAPackage(DOMAIN)
                    .should()
                    .dependOnClassesThat()
                    .resideInAnyPackage("jakarta.persistence..", "org.springframework.data..", "org.hibernate..")
                    .because("JPA belongs to persistence entities, separated from the domain models (ADR-07)")
                    .check(clases);
        }

        @Test
        @DisplayName("Only use cases and their mappers use the DTOs of other modules")
        void onlyUseCasesAndTheirMappersUseOtherModulesDtos() {
            classes()
                    .should(notUseOtherModulesDtosOutsideUseCasesAndMappers())
                    .because(
                            "use cases coordinate modules and pass only values, value objects or models to the domain (ADR-05)")
                    .check(clases);
        }

        @Test
        @DisplayName("Controller does not use repositories, services or persistence")
        void controllerDoesNotUseRepositoriesServicesOrPersistence() {
            noClasses()
                    .that()
                    .resideInAPackage(CONTROLLER)
                    .should()
                    .dependOnClassesThat()
                    .resideInAnyPackage(
                            "..internal.domain.repository..", "..internal.domain.service..", "..internal.persistence..")
                    .because("controller only calls the use cases (ADR-23)")
                    .check(clases);
        }
    }

    @Nested
    @DisplayName("conventions")
    class Conventions {

        @Test
        @DisplayName("Domain only has the packages model, service, repository and exception")
        void domainOnlyHasItsPackages() {
            classes()
                    .that()
                    .resideInAPackage(DOMAIN)
                    .should()
                    .resideInAnyPackage(
                            DOMAIN_MODEL,
                            "..internal.domain.service..",
                            "..internal.domain.repository..",
                            "..internal.domain.exception..")
                    .because(
                            "domain has no DTOs or mappers, and the business errors of a module are in domain.exception")
                    .check(clases);
        }

        @Test
        @DisplayName("JPA entities are only in persistence.entity or shared")
        void jpaEntitiesOnlyInPersistence() {
            classes()
                    .that()
                    .areAnnotatedWith(Entity.class)
                    .should()
                    .resideInAnyPackage("..internal.persistence.entity..", "com.hg.factory.shared..")
                    .because("JPA entities are separated from the domain models (ADR-07)")
                    .check(clases);
        }

        @Test
        @DisplayName("Domain models have no public setters")
        void domainModelsHaveNoPublicSetters() {
            methods()
                    .that()
                    .areDeclaredInClassesThat()
                    .resideInAPackage(DOMAIN_MODEL)
                    .and()
                    .arePublic()
                    .should()
                    .haveNameNotMatching("set[A-Z].*")
                    .because("rich models protect their rules with business methods (ADR-13)")
                    .check(clases);
        }

        @Test
        @DisplayName("Public DTOs are records")
        void publicDtosAreRecords() {
            classes()
                    .that()
                    .resideInAPackage("com.hg.factory.(*).dto")
                    .and()
                    .doNotHaveSimpleName("package-info")
                    .should()
                    .beAssignableTo(Record.class)
                    .because("public DTOs are immutable (ADR-12)")
                    .check(clases);
        }

        @Test
        @DisplayName("Module root only has its XxxModule and its events")
        void moduleRootOnlyHasItsApiAndEvents() {
            classes()
                    .that(describe("reside in the root of a module", ArchitectureArchTest::isInModuleRoot))
                    .should(beModuleInterfaceOrEvent())
                    .because("the root only exposes XxxModule and the events; public DTOs are in dto (ADR-04)")
                    .check(clases);
        }

        @Test
        @DisplayName("Every mapper uses MapStructConfig")
        void everyMapperUsesTheCommonConfig() {
            classes()
                    .that()
                    .areAnnotatedWith(Mapper.class)
                    .should(useMapStructConfig())
                    .because("MapStructConfig makes an unmapped field fail the build (ADR-14)")
                    .check(clases);
        }

        @Test
        @DisplayName("Exception handlers are in a handler package and have @Order")
        void exceptionHandlersAreInHandlerPackageWithOrder() {
            classes()
                    .that()
                    .areAnnotatedWith(RestControllerAdvice.class)
                    .should()
                    .resideInAPackage("..handler..")
                    .andShould()
                    .beAnnotatedWith(Order.class)
                    .because("the order decides which handler treats each exception (ADR-11)")
                    .check(clases);
        }

        @Test
        @DisplayName("@Transactional is only in use case implementations")
        void transactionsOnlyInUseCases() {
            classes()
                    .that()
                    .resideOutsideOfPackage("..internal.application.usecase.impl..")
                    .should(notUseTransactional())
                    .because("the use case opens the transaction, and services and repositories join it")
                    .check(clases);
        }
    }

    private static ArchCondition<JavaClass> notUseOtherModulesDtosOutsideUseCasesAndMappers() {
        return new ArchCondition<>(
                "not use the public DTOs of other modules outside application.usecase and application.mapper") {
            @Override
            public void check(JavaClass origin, ConditionEvents events) {
                if (CAN_USE_OTHER_MODULES_DTOS.matcher(origin.getPackageName()).matches()) {
                    return;
                }
                Optional<String> originModule = group(MODULE, origin.getPackageName());
                for (Dependency dependency : origin.getDirectDependenciesFromSelf()) {
                    Optional<String> dtoModule = group(PUBLIC_DTO, dependency.getTargetClass().getPackageName());
                    if (dtoModule.isPresent() && !dtoModule.equals(originModule)) {
                        events.add(SimpleConditionEvent.violated(dependency, dependency.getDescription()));
                    }
                }
            }
        };
    }

    private static ArchCondition<JavaField> notRelateToEntitiesOfOtherModules() {
        return new ArchCondition<>("not relate to entities of other modules") {
            @Override
            public void check(JavaField field, ConditionEvents events) {
                boolean isRelation = JPA_RELATIONS.stream().anyMatch(field::isAnnotatedWith);
                if (!isRelation) {
                    return;
                }
                Optional<String> ownModule = group(MODULE, field.getOwner().getPackageName());
                for (JavaClass type : field.getAllInvolvedRawTypes()) {
                    Optional<String> typeModule = group(MODULE, type.getPackageName());
                    if (typeModule.isPresent() && !typeModule.equals(ownModule)) {
                        events.add(
                                SimpleConditionEvent.violated(
                                        field,
                                        field.getFullName() + " relates to " + type.getName() + ", of another module"));
                    }
                }
            }
        };
    }

    private static boolean isInModuleRoot(JavaClass clase) {
        return MODULE_ROOT.matcher(clase.getPackageName()).matches() && !clase.getSimpleName().equals("package-info");
    }

    private static ArchCondition<JavaClass> beModuleInterfaceOrEvent() {
        return new ArchCondition<>("be the XxxModule interface or an event") {
            @Override
            public void check(JavaClass clase, ConditionEvents events) {
                boolean isModule = clase.isInterface() && clase.getSimpleName().endsWith("Module");
                boolean isEvent = clase.isAssignableTo(Record.class) && !clase.getSimpleName().endsWith("Dto");
                boolean satisfied = isModule || isEvent;
                events.add(
                        new SimpleConditionEvent(
                                clase,
                                satisfied,
                                clase.getName()
                                        + (satisfied ? " is " : " is not ")
                                        + "an XxxModule interface or an event"));
            }
        };
    }

    private static ArchCondition<JavaClass> useMapStructConfig() {
        return new ArchCondition<>("use config = MapStructConfig.class") {
            @Override
            public void check(JavaClass mapper, ConditionEvents events) {
                Object config = mapper.getAnnotationOfType(Mapper.class.getName()).get("config").orElse(null);
                boolean usesIt =
                        config instanceof JavaClass type && type.getName().equals(MapStructConfig.class.getName());
                events.add(
                        new SimpleConditionEvent(
                                mapper,
                                usesIt,
                                mapper.getName() + (usesIt ? " uses " : " does not use ") + "MapStructConfig"));
            }
        };
    }

    private static ArchCondition<JavaClass> notUseTransactional() {
        return new ArchCondition<>("not use @Transactional") {
            @Override
            public void check(JavaClass clase, ConditionEvents events) {
                if (clase.isAnnotatedWith(Transactional.class)) {
                    events.add(SimpleConditionEvent.violated(clase, clase.getName() + " has @Transactional"));
                }
                clase.getMethods().stream()
                        .filter(method -> method.isAnnotatedWith(Transactional.class))
                        .forEach(method ->
                                events.add(
                                        SimpleConditionEvent.violated(
                                                method, method.getFullName() + " has @Transactional")));
            }
        };
    }

    private static Optional<String> group(Pattern pattern, String packageName) {
        Matcher matcher = pattern.matcher(packageName);
        return matcher.matches() ? Optional.of(matcher.group(1)) : Optional.empty();
    }
}
