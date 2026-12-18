package com.hg.factory.territorios.internal.domain.model.vo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class MunicipioCodigoTest {

    @Nested
    @DisplayName("constructor")
    class Constructor {

        @Test
        @DisplayName("A municipio codigo with 5 digits is valid")
        void acceptsFiveDigits() {
            assertThat(new MunicipioCodigo("28001").valor()).isEqualTo("28001");
        }

        @ParameterizedTest
        @NullSource
        @ValueSource(strings = {"2800", "280011", "28a01"})
        @DisplayName("A municipio codigo without exactly 5 digits is rejected")
        void rejectsInvalidCodigo(String valor) {
            assertThatThrownBy(() -> new MunicipioCodigo(valor))
                    .isInstanceOf(DomainValidationException.class);
        }
    }

    @Nested
    @DisplayName("first")
    class First {

        @Test
        @DisplayName("The first municipio codigo of a provincia is the provincia codigo followed by 001")
        void startsWithProvinciaCodigo() {
            assertThat(MunicipioCodigo.first(new ProvinciaCodigo("28")))
                    .isEqualTo(new MunicipioCodigo("28001"));
        }
    }

    @Nested
    @DisplayName("next")
    class Next {

        @ParameterizedTest
        @CsvSource({"28001, 28002", "28009, 28010"})
        @DisplayName("Returns the following municipio codigo in the same provincia")
        void returnsFollowingCodigo(String valor, String expected) {
            assertThat(new MunicipioCodigo(valor).next()).isEqualTo(new MunicipioCodigo(expected));
        }

        @Test
        @DisplayName("After municipio codigo 999 of a provincia there is no next")
        void afterNineNineNineThrows() {
            assertThatThrownBy(() -> new MunicipioCodigo("28999").next())
                    .isInstanceOf(CodigoExhaustedException.class);
        }
    }
}
