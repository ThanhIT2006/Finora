package com.finora.dto;

public record LoginResponseData(
        String accessToken,
        String tokenType,
        LoginUserDto user
) {
}
