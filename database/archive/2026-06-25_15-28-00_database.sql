/*
SQLyog Ultimate v12.09 (64 bit)
MySQL - 5.7.26 : Database - demo_db
 *********************************************************************
 */
-- 头部新增备份会话变量，解决sql_mode赋值NULL报错核心问题
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

/*!40101 SET NAMES utf8 */;

/*Table structure for table `t_curriculum` */
DROP TABLE IF EXISTS `t_curriculum`;

CREATE TABLE
  `t_curriculum` (
    `c_id` bigint (20) unsigned NOT NULL AUTO_INCREMENT COMMENT '课程编号',
    `c_name` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '课程标题',
    `c_desc` varchar(500) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '课程描述',
    `c_start_date` datetime DEFAULT NULL COMMENT '课程开始日期',
    `c_end_date` datetime DEFAULT NULL COMMENT '课程结束日期',
    `c_register_start_date` datetime DEFAULT NULL COMMENT '报名开始日期',
    `c_register_end_date` datetime DEFAULT NULL COMMENT '报名结束日期',
    `c_local` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '课程举行地点',
    `c_online` enum ('0', '1') COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '是否线上举行，1:是,0:否',
    `c_number_limit` int (11) DEFAULT NULL COMMENT '课程参加人数限制',
    `c_teachers` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '授课教师',
    PRIMARY KEY (`c_id`)
  ) COMMENT = '培训课程表';

/*Data for the table `t_curriculum` */
/*Table structure for table `t_curriculum_details` */
DROP TABLE IF EXISTS `t_curriculum_details`;

CREATE TABLE
  `t_curriculum_details` (
    `cd_id` bigint (20) unsigned NOT NULL AUTO_INCREMENT COMMENT '课程内容编号',
    `cd_title` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '课程主题',
    `cd_teachers` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '授课教师(未设置时继承课程授课教师)',
    `cd_local` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '上课地点',
    `cd_start_time` datetime DEFAULT NULL COMMENT '上课开始时间',
    `cd_end_time` datetime DEFAULT NULL COMMENT '上课结束时间',
    `c_id` bigint (20) DEFAULT NULL COMMENT '课程编号',
    PRIMARY KEY (`cd_id`)
  ) COMMENT = '课程与报名关系表';

/*Data for the table `t_curriculum_details` */
/*Table structure for table `t_curriculum_work` */
DROP TABLE IF EXISTS `t_curriculum_work`;

CREATE TABLE
  `t_curriculum_work` (
    `cw_id` bigint (20) unsigned NOT NULL AUTO_INCREMENT COMMENT '课程文件编号',
    `c_id` bigint (20) DEFAULT NULL COMMENT '课程编号',
    `r_id` bigint (20) DEFAULT NULL COMMENT '上传者',
    `cf_path` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '文件存储地址',
    `cf_upload_time` datetime DEFAULT NULL COMMENT '上传时间',
    PRIMARY KEY (`cw_id`)
  );

/*Data for the table `t_curriculum_work` */
/*Table structure for table `t_register_info` */
DROP TABLE IF EXISTS `t_register_info`;

CREATE TABLE
  `t_register_info` (
    `r_id` bigint (20) unsigned NOT NULL AUTO_INCREMENT COMMENT '报名信息编号',
    `r_stu_name` varchar(50) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '报名学生姓名',
    `r_stu_gender` enum ('0', '1', '2') COLLATE utf8_unicode_ci DEFAULT '0' COMMENT '学生性别，0:保密, 1:男, 2:女',
    `r_stu_email` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '学生邮箱',
    `r_stu_phone` varchar(100) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '联系电话',
    `r_work_study_step` enum ('0', '1', '2', '3', '4', '5') COLLATE utf8_unicode_ci DEFAULT '1' COMMENT '工作学习阶段，1:本科生,2:硕士生,3:博士生,4:博士后,5:青年科学家,0:其他',
    `r_work_study_step_desc` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '自定义工作学习阶段内容(仅限其他使用)',
    `r_has_group` enum ('0', '1') COLLATE utf8_unicode_ci DEFAULT '0' COMMENT '是否有所属团队，0:没有,1:有',
    `r_chief_researcher_names` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '团队首席研究员姓名、导师姓名',
    `r_level_linux` int (11) DEFAULT '1' COMMENT 'LINUX熟悉程度：1为0基础，10为精通',
    `r_has_skilled_program_language` enum ('0', '1') COLLATE utf8_unicode_ci DEFAULT '0' COMMENT '是否擅长某种编程语言',
    `r_program_languages` varchar(200) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '擅长编程语言种类(仅限 r_has_skilled_program_language 为1时使用)',
    `r_why_register` varchar(300) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '为什么需要参加colm培训',
    `r_has_used_model` enum ('0', '1') COLLATE utf8_unicode_ci DEFAULT '0' COMMENT '是否有模式使用经历，0:无，1:有',
    `r_research_direction` varchar(500) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '研究方向',
    `r_has_clom_plan` enum ('0', '1') COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '是否有colm研究计划',
    `r_clom_plan` varchar(500) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '介绍研究经历(r_has_clom_plan 为1 时有效)',
    `r_review_status` enum ('0', '1', '2', '3', '-1') COLLATE utf8_unicode_ci DEFAULT '0' COMMENT '报名信息状态：0:审核查,1:审核中,2:审核成功,-1:审核不通过',
    `r_review_mark` varchar(500) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT '报名状态备注',
    `c_id` bigint (20) DEFAULT NULL COMMENT '报名课程Id',
    PRIMARY KEY (`r_id`)
  ) COMMENT = '暑期学校报名申请表';

/*Data for the table `t_register_info` */

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;