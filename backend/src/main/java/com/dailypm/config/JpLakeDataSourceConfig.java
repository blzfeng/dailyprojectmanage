package com.dailypm.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;

@Configuration
public class JpLakeDataSourceConfig {

    @Bean(name = "jpLakeDataSource")
    @ConfigurationProperties(prefix = "app.jplake.datasource")
    public DataSource jpLakeDataSource() {
        return DataSourceBuilder.create().build();
    }

    @Bean(name = "jpLakeJdbcTemplate")
    public JdbcTemplate jpLakeJdbcTemplate(@Qualifier("jpLakeDataSource") DataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }
}
