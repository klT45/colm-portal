package com.research.portal.dataset.dto;

public class KeywordDto {
    private Integer id;
    private String name;

    public KeywordDto() {}

    public KeywordDto(Integer id, String name) {
        this.id = id;
        this.name = name;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
