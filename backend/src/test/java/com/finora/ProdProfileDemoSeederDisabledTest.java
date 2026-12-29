package com.finora;

import com.finora.config.DemoUserInitializer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles({"prod", "test"})
class ProdProfileDemoSeederDisabledTest {

    @Autowired(required = false)
    private DemoUserInitializer demoUserInitializer;

    @Test
    void demoUserInitializerIsNotRegisteredInProdProfile() {
        assertThat(demoUserInitializer).isNull();
    }
}
