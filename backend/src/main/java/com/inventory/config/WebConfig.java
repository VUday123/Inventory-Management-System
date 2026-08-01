package com.inventory.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.File;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String frontendPath = new File("inventory-management-system/frontend").getAbsolutePath();
        String frontendLocation = "file:///" + frontendPath.replace("\\", "/");

        registry.addResourceHandler("/**")
                .addResourceLocations(frontendLocation + "/")
                .setCachePeriod(0);
    }
}
