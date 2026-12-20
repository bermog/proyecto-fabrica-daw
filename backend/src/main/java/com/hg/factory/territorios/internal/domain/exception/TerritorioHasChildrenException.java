package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.BusinessException;

public class TerritorioHasChildrenException extends BusinessException {

    public TerritorioHasChildrenException(String territorio, String hijos) {
        super("TERRITORIO_HAS_CHILDREN", territorio + " tiene " + hijos);
    }
}
