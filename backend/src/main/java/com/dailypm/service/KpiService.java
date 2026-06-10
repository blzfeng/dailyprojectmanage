package com.dailypm.service;

import com.dailypm.model.KpiRecord;
import com.dailypm.repository.KpiRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class KpiService {

    private final KpiRepository repository;

    public KpiService(KpiRepository repository) {
        this.repository = repository;
    }

    public List<KpiRecord> getAll() {
        return repository.findAll();
    }

    public KpiRecord getById(int id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found: " + id));
    }

    public KpiRecord create(KpiRecord record) {
        if (record.getIndicatorType() == null || record.getIndicatorType().isBlank()) {
            throw new IllegalArgumentException("indicator_type is required");
        }
        if (record.getKpiName() == null || record.getKpiName().isBlank()) {
            throw new IllegalArgumentException("kpi_name is required");
        }
        return repository.insert(record);
    }

    public KpiRecord update(int id, KpiRecord record) {
        KpiRecord existing = getById(id);
        repository.update(id, record);
        return getById(id);
    }

    public void delete(int id) {
        if (!repository.delete(id)) {
            throw new RuntimeException("Record not found: " + id);
        }
    }
}
