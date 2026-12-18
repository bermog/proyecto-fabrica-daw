package com.hg.factory.territorios.internal.persistence.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class MunicipioEntityMapperTest {

    @Nested
    @DisplayName("toPagina")
    class ToPagina {

        @Test
        @DisplayName("With total 0, gives 0 totalPaginas")
        void withoutMunicipiosHasNoPaginas() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Pagina<Municipio> pagina = mapper.toPagina(List.of(), 0, 10, 0);

            assertThat(pagina.totalPaginas()).isZero();
        }

        @Test
        @DisplayName("With total 20 and size 10, gives 2 totalPaginas")
        void withExactTotalHasExactPaginas() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Pagina<Municipio> pagina = mapper.toPagina(List.of(), 0, 10, 20);

            assertThat(pagina.totalPaginas()).isEqualTo(2);
        }

        @Test
        @DisplayName("With total 21 and size 10, gives 3 totalPaginas")
        void roundsTotalPaginasUp() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Pagina<Municipio> pagina = mapper.toPagina(List.of(), 0, 10, 21);

            assertThat(pagina.totalPaginas()).isEqualTo(3);
        }

        @Test
        @DisplayName("Copies the numero and the tamano of the pagina")
        void copiesNumeroAndTamano() {
            MunicipioEntityMapper mapper = new MunicipioEntityMapperImpl();

            Pagina<Municipio> pagina = mapper.toPagina(List.of(), 2, 25, 100);

            assertThat(pagina.numero()).isEqualTo(2);
            assertThat(pagina.tamano()).isEqualTo(25);
        }
    }
}
