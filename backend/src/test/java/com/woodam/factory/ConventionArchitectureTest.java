package com.woodam.factory;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.methods;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaField;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchCondition;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.lang.ConditionEvents;
import com.tngtech.archunit.lang.SimpleConditionEvent;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.mapstruct.Mapper;
import org.springframework.core.annotation.Order;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Convenciones de paquetes, anotaciones y nombres (ADR-06).
 * Cada regla se formula sobre un conjunto que no queda vacío en cuanto existe un módulo completo,
 * porque las reglas fallan si no encuentran clases que comprobar.
 */
class ConventionArchitectureTest {

    private static final Pattern MODULO = Pattern.compile("^com\\.woodam\\.factory\\.(\\w+)(\\..*)?$");
    private static final Pattern RAIZ_DE_MODULO = Pattern.compile("^com\\.woodam\\.factory\\.(?!shared$)\\w+$");
    private static final List<Class<? extends java.lang.annotation.Annotation>> RELACIONES_JPA =
            List.of(ManyToOne.class, OneToMany.class, OneToOne.class, ManyToMany.class);

    private static JavaClasses clases;

    @BeforeAll
    static void importarClases() {
        clases = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("com.woodam.factory");
    }

    @Test
    void domainSoloTieneSusCarpetas() {
        ArchRule regla = classes()
                .that().resideInAPackage("..internal.domain..")
                .should().resideInAnyPackage("..internal.domain.model..", "..internal.domain.service..",
                        "..internal.domain.repository..", "..internal.domain.dto..", "..internal.domain.mapper..")
                .because("domain solo contiene model, service, repository, dto y mapper");
        regla.check(clases);
    }

    @Test
    void entidadesJpaSoloEnPersistence() {
        ArchRule regla = classes()
                .that().areAnnotatedWith(Entity.class)
                .should().resideInAnyPackage("..internal.persistence.entity..", "com.woodam.factory.shared..")
                .because("las entidades JPA van en persistence/entity, separadas del dominio (ADR-07)");
        regla.check(clases);
    }

    @Test
    void sinRelacionesJpaEntreModulos() {
        ArchRule regla = fields()
                .that().areDeclaredInClassesThat().areAnnotatedWith(Entity.class)
                .should(noRelacionarseConEntidadesDeOtroModulo())
                .because("entre módulos se guarda la clave, no una relación JPA (ADR-04)");
        regla.check(clases);
    }

    @Test
    void modelosSinSettersPublicos() {
        ArchRule regla = methods()
                .that().areDeclaredInClassesThat().resideInAPackage("..internal.domain.model..")
                .and().arePublic()
                .should().haveNameNotMatching("set[A-Z].*")
                .because("los modelos ricos protegen sus reglas con métodos de negocio (ADR-13)");
        regla.check(clases);
    }

    @Test
    void lasClasesDtoEstanEnUnPaqueteDto() {
        ArchRule regla = classes()
                .that().haveSimpleNameEndingWith("Dto")
                .should().resideInAPackage("..dto..")
                .because("cada capa guarda sus DTOs en su carpeta dto (ADR-12)");
        regla.check(clases);
    }

    @Test
    void losDtosPublicosSonRecords() {
        ArchRule regla = classes()
                .that().resideInAPackage("com.woodam.factory.(*).dto")
                .and().doNotHaveSimpleName("package-info")
                .should().beAssignableTo(Record.class)
                .because("los DTOs públicos son records inmutables (ADR-12)");
        regla.check(clases);
    }

    @Test
    void laRaizDeUnModuloSoloTieneSuApiYEventos() {
        ArchRule regla = classes()
                .that(new com.tngtech.archunit.base.DescribedPredicate<JavaClass>("están en la raíz de un módulo") {
                    @Override
                    public boolean test(JavaClass clase) {
                        return RAIZ_DE_MODULO.matcher(clase.getPackageName()).matches()
                                && !clase.getSimpleName().equals("package-info");
                    }
                })
                .should(serSuModuleOUnEvento())
                .because("la raíz solo expone XxxModule y los eventos; los DTOs van en dto/ (ADR-04)");
        regla.check(clases);
    }

    @Test
    void todoMapperUsaLaConfiguracionComun() {
        ArchRule regla = classes()
                .that().areAnnotatedWith(Mapper.class)
                .should(usarMapStructConfig())
                .because("MapStructConfig fija componentModel y que un campo sin mapear falle (ADR-14)");
        regla.check(clases);
    }

    @Test
    void controllerNoUsaRepositoriosServiciosNiPersistencia() {
        ArchRule regla = noClasses()
                .that().resideInAPackage("..internal.controller..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "..internal.domain.repository..", "..internal.domain.service..", "..internal.persistence..")
                .because("el controller solo habla con los casos de uso");
        regla.check(clases);
    }

    @Test
    void handlersEnSuCarpetaYConOrden() {
        ArchRule regla = classes()
                .that().areAnnotatedWith(RestControllerAdvice.class)
                .should().resideInAPackage("..handler..")
                .andShould().beAnnotatedWith(Order.class)
                .because("el orden decide qué handler trata cada excepción (ADR-11)");
        regla.check(clases);
    }

    @Test
    void securitySoloEnUsuarios() {
        ArchRule regla = classes()
                .that().resideOutsideOfPackage("com.woodam.factory.usuarios..")
                .should().resideOutsideOfPackage("..internal.security..")
                .because("la seguridad vive en usuarios (ADR-08)");
        regla.check(clases);
    }

    @Test
    void transaccionesSoloEnLosCasosDeUso() {
        ArchRule regla = classes()
                .that().resideOutsideOfPackage("..internal.application.usecase.impl..")
                .should(noUsarTransactional())
                .because("la transacción la abre el caso de uso y el resto se une a ella");
        regla.check(clases);
    }

    private static ArchCondition<JavaField> noRelacionarseConEntidadesDeOtroModulo() {
        return new ArchCondition<>("no relacionarse con entidades de otro módulo") {
            @Override
            public void check(JavaField campo, ConditionEvents eventos) {
                boolean esRelacion = RELACIONES_JPA.stream().anyMatch(campo::isAnnotatedWith);
                if (!esRelacion) {
                    return;
                }
                Optional<String> moduloPropio = modulo(campo.getOwner().getPackageName());
                for (JavaClass tipo : campo.getAllInvolvedRawTypes()) {
                    Optional<String> moduloTipo = modulo(tipo.getPackageName());
                    if (moduloTipo.isPresent() && !moduloTipo.equals(moduloPropio)) {
                        eventos.add(SimpleConditionEvent.violated(campo,
                                campo.getFullName() + " se relaciona con " + tipo.getName() + ", de otro módulo"));
                    }
                }
            }
        };
    }

    private static ArchCondition<JavaClass> serSuModuleOUnEvento() {
        return new ArchCondition<>("ser la interfaz XxxModule o un evento") {
            @Override
            public void check(JavaClass clase, ConditionEvents eventos) {
                boolean esModule = clase.isInterface() && clase.getSimpleName().endsWith("Module");
                boolean esEvento = clase.isAssignableTo(Record.class) && !clase.getSimpleName().endsWith("Dto");
                eventos.add(new SimpleConditionEvent(clase, esModule || esEvento,
                        clase.getName() + (esModule || esEvento ? " es " : " no es ") + "la interfaz XxxModule ni un evento"));
            }
        };
    }

    private static ArchCondition<JavaClass> usarMapStructConfig() {
        return new ArchCondition<>("usar config = MapStructConfig.class") {
            @Override
            public void check(JavaClass clase, ConditionEvents eventos) {
                Object config = clase.getAnnotationOfType(Mapper.class.getName()).get("config").orElse(null);
                boolean usa = config instanceof JavaClass tipo && tipo.getName().equals("com.woodam.factory.shared.MapStructConfig");
                eventos.add(new SimpleConditionEvent(clase, usa,
                        clase.getName() + (usa ? " usa " : " no usa ") + "MapStructConfig"));
            }
        };
    }

    private static ArchCondition<JavaClass> noUsarTransactional() {
        return new ArchCondition<>("no usar @Transactional") {
            @Override
            public void check(JavaClass clase, ConditionEvents eventos) {
                if (clase.isAnnotatedWith(Transactional.class)) {
                    eventos.add(SimpleConditionEvent.violated(clase, clase.getName() + " lleva @Transactional"));
                }
                clase.getMethods().stream()
                        .filter(metodo -> metodo.isAnnotatedWith(Transactional.class))
                        .forEach(metodo -> eventos.add(SimpleConditionEvent.violated(metodo,
                                metodo.getFullName() + " lleva @Transactional")));
            }
        };
    }

    private static Optional<String> modulo(String paquete) {
        Matcher m = MODULO.matcher(paquete);
        return m.matches() ? Optional.of(m.group(1)) : Optional.empty();
    }
}
