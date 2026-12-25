package com.hg.factory.territorios.internal.persistence.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.domain.Page;
import com.hg.factory.territorios.internal.domain.model.Municipio;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.List;

class MunicipioEntityMapperTest {

    @Nested
    @DisplayName("toPage")
    class ToPage {

        @Test
        @DisplayName("With total 0, gives 0 totalPages")
        void withoutMunicipiosHasNoPages() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Page<Municipio> page = mapper.toPage(List.of(), 0, 10, 0);

            assertThat(page.totalPages()).isZero();
        }

        @Test
        @DisplayName("With total 20 and size 10, gives 2 totalPages")
        void withExactTotalHasExactPages() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Page<Municipio> page = mapper.toPage(List.of(), 0, 10, 20);

            assertThat(page.totalPages()).isEqualTo(2);
        }

        @Test
        @DisplayName("With total 21 and size 10, gives 3 totalPages")
        void roundsTotalPagesUp() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Page<Municipio> page = mapper.toPage(List.of(), 0, 10, 21);

            assertThat(page.totalPages()).isEqualTo(3);
        }

        @Test
        @DisplayName("Copies the number and the size of the page")
        void copiesNumberAndSize() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Page<Municipio> page = mapper.toPage(List.of(), 2, 25, 100);

            assertThat(page.number()).isEqualTo(2);
            assertThat(page.size()).isEqualTo(25);
        }
    }
}
