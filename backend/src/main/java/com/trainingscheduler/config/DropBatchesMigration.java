package com.trainingscheduler.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Batches were removed: students join courses on their own, so there are no classes to group them into.
 * Hibernate's ddl-auto=update never drops anything, so databases made by older versions still hold the
 * enrollments.batch_id column and the batches table. This removes them once; on later starts it does nothing.
 */
@Component
@Order(0)
public class DropBatchesMigration implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DropBatchesMigration.class);

    private final JdbcTemplate jdbc;

    public DropBatchesMigration(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        Integer left = jdbc.queryForObject(
                "SELECT COUNT(*) FROM information_schema.columns WHERE LOWER(table_name) = 'enrollments' AND LOWER(column_name) = 'batch_id'",
                Integer.class);
        Integer table = jdbc.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE LOWER(table_name) = 'batches'", Integer.class);
        if ((left == null || left == 0) && (table == null || table == 0)) return;
        jdbc.execute("ALTER TABLE enrollments DROP COLUMN IF EXISTS batch_id");
        jdbc.execute("DROP TABLE IF EXISTS batches");
        log.info("Removed the old batches table and enrollments.batch_id column");
    }
}
