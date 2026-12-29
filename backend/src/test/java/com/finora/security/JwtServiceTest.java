package com.finora.security;

import com.finora.entity.User;
import com.finora.entity.UserRole;
import com.finora.exception.InvalidJwtConfigurationException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    @Test
    void rejectsMissingOrShortJwtSecret() {
        JwtProperties emptyProps = new JwtProperties();
        emptyProps.setSecret("");
        emptyProps.setExpirationMs(60_000);
        JwtService emptySecretService = new JwtService(emptyProps);

        User user = new User();
        user.setId(1L);
        user.setEmail("demo@finora.local");
        user.setRole(UserRole.USER);

        assertThatThrownBy(() -> emptySecretService.generateAccessToken(user))
                .isInstanceOf(InvalidJwtConfigurationException.class);

        JwtProperties shortProps = new JwtProperties();
        shortProps.setSecret("too-short-secret");
        shortProps.setExpirationMs(60_000);
        JwtService shortSecretService = new JwtService(shortProps);

        assertThatThrownBy(() -> shortSecretService.generateAccessToken(user))
                .isInstanceOf(InvalidJwtConfigurationException.class);
    }

    @Test
    void generatesAndValidatesTokenWhenConfiguredProperly() {
        JwtProperties props = new JwtProperties();
        props.setSecret("valid-test-jwt-secret-with-at-least-32-characters");
        props.setExpirationMs(60_000);
        JwtService jwtService = new JwtService(props);

        User user = new User();
        user.setId(1L);
        user.setEmail("demo@finora.local");
        user.setRole(UserRole.USER);

        String token = jwtService.generateAccessToken(user);
        assertThat(jwtService.isTokenValid(token, "demo@finora.local")).isTrue();
        assertThat(jwtService.isTokenValid(token, "other@finora.local")).isFalse();
    }
}
