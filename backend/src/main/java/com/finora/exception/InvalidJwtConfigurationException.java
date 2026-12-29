package com.finora.exception;

public class InvalidJwtConfigurationException extends RuntimeException {

    public InvalidJwtConfigurationException(String message) {
        super(message);
    }
}
