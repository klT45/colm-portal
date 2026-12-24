package com.research.portal.training.dto;

import jakarta.validation.constraints.*;

public class CreateTrainingRegistrationRequest {

    @NotBlank
    @Size(max = 50)
    private String name;

    @NotBlank
    @Pattern(regexp = "0|1|2")
    private String gender;

    @NotBlank
    @Email
    @Size(max = 200)
    private String email;

    @NotBlank
    @Size(max = 100)
    private String phone;

    @NotBlank
    @Size(max = 255)
    private String affiliation;

    @NotBlank
    @Pattern(regexp = "0|1|2|3|4|5")
    private String workStudyStep;

    @Size(max = 200)
    private String workStudyStepDesc;

    @NotNull
    private Boolean hasGroup;

    @Size(max = 200)
    private String chiefResearcherNames;

    @NotNull
    @Min(1)
    @Max(10)
    private Integer linuxLevel;

    @NotNull
    private Boolean hasSkilledProgramLanguage;

    @Size(max = 200)
    private String programLanguages;

    @NotBlank
    @Size(max = 300)
    private String whyRegister;

    @NotNull
    private Boolean hasUsedModel;

    @NotBlank
    @Size(max = 500)
    private String researchDirection;

    @NotNull
    private Boolean hasColmPlan;

    @Size(max = 500)
    private String colmPlan;

    @NotBlank
    @Size(max = 1000)
    private String researchExperience;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAffiliation() { return affiliation; }
    public void setAffiliation(String affiliation) { this.affiliation = affiliation; }
    public String getWorkStudyStep() { return workStudyStep; }
    public void setWorkStudyStep(String workStudyStep) { this.workStudyStep = workStudyStep; }
    public String getWorkStudyStepDesc() { return workStudyStepDesc; }
    public void setWorkStudyStepDesc(String workStudyStepDesc) { this.workStudyStepDesc = workStudyStepDesc; }
    public Boolean getHasGroup() { return hasGroup; }
    public void setHasGroup(Boolean hasGroup) { this.hasGroup = hasGroup; }
    public String getChiefResearcherNames() { return chiefResearcherNames; }
    public void setChiefResearcherNames(String chiefResearcherNames) { this.chiefResearcherNames = chiefResearcherNames; }
    public Integer getLinuxLevel() { return linuxLevel; }
    public void setLinuxLevel(Integer linuxLevel) { this.linuxLevel = linuxLevel; }
    public Boolean getHasSkilledProgramLanguage() { return hasSkilledProgramLanguage; }
    public void setHasSkilledProgramLanguage(Boolean hasSkilledProgramLanguage) { this.hasSkilledProgramLanguage = hasSkilledProgramLanguage; }
    public String getProgramLanguages() { return programLanguages; }
    public void setProgramLanguages(String programLanguages) { this.programLanguages = programLanguages; }
    public String getWhyRegister() { return whyRegister; }
    public void setWhyRegister(String whyRegister) { this.whyRegister = whyRegister; }
    public Boolean getHasUsedModel() { return hasUsedModel; }
    public void setHasUsedModel(Boolean hasUsedModel) { this.hasUsedModel = hasUsedModel; }
    public String getResearchDirection() { return researchDirection; }
    public void setResearchDirection(String researchDirection) { this.researchDirection = researchDirection; }
    public Boolean getHasColmPlan() { return hasColmPlan; }
    public void setHasColmPlan(Boolean hasColmPlan) { this.hasColmPlan = hasColmPlan; }
    public String getColmPlan() { return colmPlan; }
    public void setColmPlan(String colmPlan) { this.colmPlan = colmPlan; }
    public String getResearchExperience() { return researchExperience; }
    public void setResearchExperience(String researchExperience) { this.researchExperience = researchExperience; }
}
