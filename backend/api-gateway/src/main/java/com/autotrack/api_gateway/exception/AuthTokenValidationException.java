package com.autotrack.api_gateway.exception;

public class AuthTokenValidationException extends Exception{

    public AuthTokenValidationException(String msg){
        super(msg);
    }
}
