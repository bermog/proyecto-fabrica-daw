package com.hg.factory.territorios.internal.domain.model.vo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hg.factory.shared.exception.DomainValidationException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

class TerritorioNombreTest {

    @Nested
    @DisplayName("constructor")
    class Constructor {

        @ParameterizedTest
        @ValueSource(ints = {1, 100})
        @DisplayName("A nombre with 1 to 100 characters is valid")
        void acceptsLengthFromOneToHundred(int length) {
            String valor = "a".repeat(length);

            assertThat(new TerritorioNombre(valor).valor()).isEqualTo(valor);
        }

        @ParameterizedTest
        @NullAndEmptySource
        @ValueSource(strings = {"   "})
        @DisplayName("A nombre that is missing or only spaces is rejected")
        void rejectsBlankNombre(String valor) {
            assertThatThrownBy(() -> new TerritorioNombre(valor))
                    .isInstanceOf(DomainValidationException.class);
        }

        @Test
        @DisplayName("A nombre with 101 characters is rejected")
        void rejectsMoreThanHundredCharacters() {
            String valor = "a".repeat(101);

            assertThatThrownBy(() -> new TerritorioNombre(valor))
                    .isInstanceOf(DomainValidationException.class);
        }
    }
}
