package com.example.search_service.client;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class FileServiceClientFallBack implements FileSearchClient {
    @Override
    public List<Map<String, Object>> getAllFiles() {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> getAllFilesByFolderId(Long folderId) {
        return List.of();
    }
}