package com.example.search_service.controller;

import com.example.search_service.client.FileSearchClient;
import com.example.search_service.client.FolderSearchClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    @Autowired
    private FileSearchClient fileSearchClient;

    @Autowired
    private FolderSearchClient folderSearchClient;

    @GetMapping
    public Map<String,Object> search(@RequestParam String query) {
        List<Map<String,Object>> allFiles = fileSearchClient.getAllFiles();
        List<Map<String,Object>> allFolders = folderSearchClient.getAllFolders();

        List<Map<String,Object>> fileResult = allFiles.stream()
                .filter(f -> matchesName(f, query))
                .toList();

        List<Map<String,Object>> folderResult = allFolders.stream()
                .filter(f -> matchesName(f, query))
                .toList();

        Map<String,Object> res = new HashMap<>();
        res.put("files", fileResult);
        res.put("folders", folderResult);
        return res;
    }

    @GetMapping("/files")
    public List<Map<String,Object>> searchFiles(@RequestParam String query) {
        return fileSearchClient.getAllFiles().stream()
                .filter(f -> matchesName(f, query))
                .toList();
    }

    @GetMapping("/folders")
    public List<Map<String,Object>> searchFolders(@RequestParam String query) {
        return folderSearchClient.getAllFolders().stream()
                .filter(f -> matchesName(f, query))
                .toList();
    }

    private boolean matchesName(Map<String,Object> item, String query) {
        Object name = item.get("name");
        return name != null && name.toString().toLowerCase().contains(query.toLowerCase());
    }
}
