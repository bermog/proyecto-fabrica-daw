package com.woodam.factory;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.methods;

import com.tngtech.archunit.base.DescribedPredicate;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaMethod;
import com.tngtech.archunit.core.domain.JavaModifier;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchCondition;
import com.tngtech.archunit.lang.ArchRule;
import com.tngtech.archunit.lang.ConditionEvents;
import com.tngtech.archunit.lang.SimpleConditionEvent;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/** ADR-08: todo endpoint declara quién puede usarlo. Los públicos usan {@code permitAll()}. */
class SecurityArchitectureTest {

    private static final ArchRule ENDPOINTS_DECLARAN_PERMISO = methods()
            .that(sonEndpoints())
            .should(tenerPreAuthorize())
            .because("sin @PreAuthorize, cualquier usuario autenticado podría usar el endpoint (ADR-08)");

    @Test
    void todoEndpointDeclaraSuPermiso() {
        JavaClasses clases = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("com.woodam.factory");

        ENDPOINTS_DECLARAN_PERMISO.check(clases);
    }

    /**
     * Incluye los métodos públicos sin anotación de ruta, porque con API first la ruta puede estar en
     * la interfaz generada desde OpenAPI y no en el controlador.
     */
    private static DescribedPredicate<JavaMethod> sonEndpoints() {
        return DescribedPredicate.describe("son endpoints de un controlador", metodo ->
                metodo.getOwner().isMetaAnnotatedWith(Controller.class)
                        && !metodo.getModifiers().contains(JavaModifier.SYNTHETIC)
                        && !metodo.getModifiers().contains(JavaModifier.STATIC)
                        && (metodo.getModifiers().contains(JavaModifier.PUBLIC)
                                || metodo.isMetaAnnotatedWith(RequestMapping.class)));
    }

    private static ArchCondition<JavaMethod> tenerPreAuthorize() {
        return new ArchCondition<>("tener @PreAuthorize en el método o en su clase") {
            @Override
            public void check(JavaMethod metodo, ConditionEvents eventos) {
                boolean declarado = metodo.isMetaAnnotatedWith(PreAuthorize.class)
                        || metodo.getOwner().isMetaAnnotatedWith(PreAuthorize.class);
                eventos.add(new SimpleConditionEvent(metodo, declarado,
                        metodo.getFullName() + (declarado ? " tiene" : " no tiene") + " @PreAuthorize"));
            }
        };
    }
}
