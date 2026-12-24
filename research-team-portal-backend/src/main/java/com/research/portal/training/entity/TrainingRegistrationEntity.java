package com.research.portal.training.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "t_register_info")
public class TrainingRegistrationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "r_id")
    private Long id;

    @Column(name = "r_user_id")
    private Long userId;

    @Column(name = "r_stu_name", length = 50)
    private String name;

    @Column(name = "r_stu_gender", length = 1)
    private String gender;

    @Column(name = "r_stu_email", length = 200)
    private String email;

    @Column(name = "r_stu_phone", length = 100)
    private String phone;

    @Column(name = "r_affiliation", length = 255)
    private String affiliation;

    @Column(name = "r_work_study_step", length = 1)
    private String workStudyStep;

    @Column(name = "r_work_study_step_desc", length = 200)
    private String workStudyStepDesc;

    @Column(name = "r_has_group", length = 1)
    private String hasGroup;

    @Column(name = "r_chief_researcher_names", length = 200)
    private String chiefResearcherNames;

    @Column(name = "r_level_linux")
    private Integer linuxLevel;

    @Column(name = "r_has_skilled_program_language", length = 1)
    private String hasSkilledProgramLanguage;

    @Column(name = "r_program_languages", length = 200)
    private String programLanguages;

    @Column(name = "r_why_register", length = 300)
    private String whyRegister;

    @Column(name = "r_has_used_model", length = 1)
    private String hasUsedModel;

    @Column(name = "r_research_direction", length = 500)
    private String researchDirection;

    @Column(name = "r_has_clom_plan", length = 1)
    private String hasColmPlan;

    @Column(name = "r_clom_plan", length = 500)
    private String colmPlan;

    @Column(name = "r_research_experience", length = 1000)
    private String researchExperience;

    @Column(name = "r_review_status", length = 2)
    private String reviewStatus;

    @Column(name = "r_review_mark", length = 500)
    private String reviewMark;

    /** 管理员实际审核通过/不通过的时间；未审核时为空。 */
    @Column(name = "r_review_at")
    private Instant reviewAt;

    @Column(name = "c_id")
    private Long courseId;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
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
    public String getHasGroup() { return hasGroup; }
    public void setHasGroup(String hasGroup) { this.hasGroup = hasGroup; }
    public String getChiefResearcherNames() { return chiefResearcherNames; }
    public void setChiefResearcherNames(String chiefResearcherNames) { this.chiefResearcherNames = chiefResearcherNames; }
    public Integer getLinuxLevel() { return linuxLevel; }
    public void setLinuxLevel(Integer linuxLevel) { this.linuxLevel = linuxLevel; }
    public String getHasSkilledProgramLanguage() { return hasSkilledProgramLanguage; }
    public void setHasSkilledProgramLanguage(String hasSkilledProgramLanguage) { this.hasSkilledProgramLanguage = hasSkilledProgramLanguage; }
    public String getProgramLanguages() { return programLanguages; }
    public void setProgramLanguages(String programLanguages) { this.programLanguages = programLanguages; }
    public String getWhyRegister() { return whyRegister; }
    public void setWhyRegister(String whyRegister) { this.whyRegister = whyRegister; }
    public String getHasUsedModel() { return hasUsedModel; }
    public void setHasUsedModel(String hasUsedModel) { this.hasUsedModel = hasUsedModel; }
    public String getResearchDirection() { return researchDirection; }
    public void setResearchDirection(String researchDirection) { this.researchDirection = researchDirection; }
    public String getHasColmPlan() { return hasColmPlan; }
    public void setHasColmPlan(String hasColmPlan) { this.hasColmPlan = hasColmPlan; }
    public String getColmPlan() { return colmPlan; }
    public void setColmPlan(String colmPlan) { this.colmPlan = colmPlan; }
    public String getResearchExperience() { return researchExperience; }
    public void setResearchExperience(String researchExperience) { this.researchExperience = researchExperience; }
    public String getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }
    public String getReviewMark() { return reviewMark; }
    public void setReviewMark(String reviewMark) { this.reviewMark = reviewMark; }
    public Instant getReviewAt() { return reviewAt; }
    public void setReviewAt(Instant reviewAt) { this.reviewAt = reviewAt; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
}
