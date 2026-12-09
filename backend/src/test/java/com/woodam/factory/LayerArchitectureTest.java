package com.woodam.factory;

import static com.tngtech.archunit.base.DescribedPredicate.not;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.ENUMS;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.Dependency;
import com.tngtech.archunit.core.domain.JavaClass;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchCondition;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.lang.ConditionEvents;
import com.tngtech.archunit.lang.SimpleConditionEvent;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/**
 * Reglas de capas dentro de cada módulo (ADR-05, ADR-06, ADR-12 y ADR-13).
 * Los DTOs generados desde OpenAPI van en {@code <modulo>.internal.controller.dto}.
 */
class LayerArchitectureTest {

    private static final String CONTROLLER = "..internal.controller..";
    private static final String APPLICATION = "..internal.application..";
    private static final String DOMAIN = "..internal.domain..";
    private static final String MODELS = "..internal.domain.model..";

    private static final Pattern MODULO = Pattern.compile("^com\\.woodam\\.factory\\.(\\w+)(\\..*)?$");
    private static final Pattern DTO_PUBLICO = Pattern.compile("^com\\.woodam\\.factory\\.(\\w+)\\.dto(\\..*)?$");
    private static final Pattern PUEDE_USAR_DTOS_AJENOS =
            Pattern.compile("^com\\.woodam\\.factory\\.\\w+\\.internal\\.application\\.(usecase|mapper)(\\..*)?$");

    private static JavaClasses clases;

    @BeforeAll
    static void importarClases() {
        clases = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("com.woodam.factory");
    }

    @Test
    void controllerNoUsaModelosDeDominio() {
        ArchRule regla = noClasses()
                .that().resideInAPackage(CONTROLLER)
                .should().dependOnClassesThat(resideInAPackage(MODELS).and(not(ENUMS)))
                .because("el controller recibe DTOs de domain/dto, nunca modelos; los enums sí se permiten (ADR-12)");
        regla.check(clases);
    }

    @Test
    void applicationYDomainNoUsanLosAdaptadores() {
        ArchRule regla = noClasses()
                .that().resideInAnyPackage(APPLICATION, DOMAIN)
                .should().dependOnClassesThat().resideInAnyPackage(
                        CONTROLLER, "..internal.persistence..", "..internal.client..", "..internal.messaging..",
                        "..internal.storage..")
                .because("los casos de uso solo conocen DTOs de domain/dto; los adaptadores traducen sus propios DTOs (ADR-12)");
        regla.check(clases);
    }

    @Test
    void domainNoUsaOtrasCapas() {
        ArchRule regla = noClasses()
                .that().resideInAPackage(DOMAIN)
                .should().dependOnClassesThat().resideInAnyPackage(
                        APPLICATION, CONTROLLER,
                        "..internal.persistence..", "..internal.messaging..", "..internal.client..",
                        "..internal.storage..", "..internal.security..")
                .because("el dominio es el centro: las demás capas dependen de él, no al revés (ADR-13)");
        regla.check(clases);
    }

    @Test
    void domainNoUsaJpa() {
        ArchRule regla = noClasses()
                .that().resideInAPackage(DOMAIN)
                .should().dependOnClassesThat().resideInAnyPackage(
                        "jakarta.persistence..", "org.springframework.data..", "org.hibernate..")
                .because("las anotaciones JPA van en persistence/entity, no en el dominio (ADR-07)");
        regla.check(clases);
    }

    @Test
    void soloLosCasosDeUsoYSusMappersUsanDtosPublicosDeOtrosModulos() {
        ArchRule regla = classes()
                .should(noUsarDtosPublicosDeOtrosModulosFueraDeUsecaseOMapper())
                .because("los casos de uso coordinan con otros módulos y pasan al dominio solo valores o DTOs propios (ADR-05)");
        regla.check(clases);
    }

    private static ArchCondition<JavaClass> noUsarDtosPublicosDeOtrosModulosFueraDeUsecaseOMapper() {
        return new ArchCondition<>("no usar los DTOs públicos de otros módulos fuera de application/usecase y application/mapper") {
            @Override
            public void check(JavaClass origen, ConditionEvents eventos) {
                if (PUEDE_USAR_DTOS_AJENOS.matcher(origen.getPackageName()).matches()) {
                    return;
                }
                Optional<String> moduloOrigen = grupo(MODULO, origen.getPackageName());
                for (Dependency dependencia : origen.getDirectDependenciesFromSelf()) {
                    Optional<String> moduloDto = grupo(DTO_PUBLICO, dependencia.getTargetClass().getPackageName());
                    if (moduloDto.isPresent() && !moduloDto.equals(moduloOrigen)) {
                        eventos.add(SimpleConditionEvent.violated(dependencia, dependencia.getDescription()));
                    }
                }
            }
        };
    }

    private static Optional<String> grupo(Pattern patron, String paquete) {
        Matcher m = patron.matcher(paquete);
        return m.matches() ? Optional.of(m.group(1)) : Optional.empty();
    }
}
