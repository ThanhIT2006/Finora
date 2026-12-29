package com.finora;

import com.finora.config.DemoUserProperties;
import com.finora.security.JwtProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties({JwtProperties.class, DemoUserProperties.class})
public class FinoraApplication {

    public static void main(String[] args) {
        SpringApplication.run(FinoraApplication.class, args);
    }
}
