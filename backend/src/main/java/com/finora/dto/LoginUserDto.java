package com.finora.dto;

public record LoginUserDto(
        Long id,
        String fullName,
        String email,
        String role
) {
}
