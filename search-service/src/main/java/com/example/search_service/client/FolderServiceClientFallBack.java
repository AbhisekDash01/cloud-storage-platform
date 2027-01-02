package com.example.search_service.client;

import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class FolderServiceClientFallBack implements FolderSearchClient {
    @Override
    public List<Map<String, Object>> getAllFolders() {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> getAllFilesByParent(Long parentId) {
        return List.of();
    }
}
