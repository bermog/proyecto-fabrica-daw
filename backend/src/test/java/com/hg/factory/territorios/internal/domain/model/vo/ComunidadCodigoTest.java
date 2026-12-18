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
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class ComunidadCodigoTest {

    @Nested
    @DisplayName("constructor")
    class Constructor {

        @ParameterizedTest
        @ValueSource(strings = {"01", "00", "99"})
        @DisplayName("A comunidad codigo with 2 digits is valid")
        void acceptsTwoDigits(String valor) {
            assertThat(new ComunidadCodigo(valor).valor()).isEqualTo(valor);
        }

        @ParameterizedTest
        @NullAndEmptySource
        @ValueSource(strings = {"1", "123", "a1"})
        @DisplayName("A comunidad codigo without exactly 2 digits is rejected")
        void rejectsInvalidCodigo(String valor) {
            assertThatThrownBy(() -> new ComunidadCodigo(valor))
                    .isInstanceOf(DomainValidationException.class);
        }
    }

    @Nested
    @DisplayName("first")
    class First {

        @Test
        @DisplayName("The first comunidad codigo is 01")
        void isZeroOne() {
            assertThat(ComunidadCodigo.first()).isEqualTo(new ComunidadCodigo("01"));
        }
    }

    @Nested
    @DisplayName("next")
    class Next {

        @ParameterizedTest
        @CsvSource({"01, 02", "09, 10", "00, 01"})
        @DisplayName("Returns the following comunidad codigo")
        void returnsFollowingCodigo(String valor, String expected) {
            assertThat(new ComunidadCodigo(valor).next()).isEqualTo(new ComunidadCodigo(expected));
        }

        @Test
        @DisplayName("After comunidad codigo 99 there is no next")
        void afterNinetyNineThrows() {
            assertThatThrownBy(() -> new ComunidadCodigo("99").next())
                    .isInstanceOf(CodigoExhaustedException.class);
        }
    }
}
