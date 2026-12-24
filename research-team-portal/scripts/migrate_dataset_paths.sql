-- ============================================
-- 数据集文件下载路径迁移 SQL
-- 将下载地址从旧的前端项目路径迁移为相对路径
--
-- 目录结构要求:
--   colm/
--     data/dataset/          ← 数据集文件存放目录
--     research-team-portal/       (前端)
--     research-team-portal-backend/ (后端)
--
-- 后端 FileDownloadUtil 以 .. 为 basePath，
-- DatasetService 在下载时拼接 "data/dataset/" 前缀，
-- 最终解析为: colm/data/dataset/<download_url>
-- ============================================

SET NAMES utf8mb4;

-- 1. 更新 variables 表的 download_url
-- 旧路径: /dataset/landbench/0/clay_0-5cm_mean.nc
-- 新路径: landbench/0/clay_0-5cm_mean.nc  (不含前缀，后端负责拼接 data/dataset/)
UPDATE variables
SET download_url = SUBSTRING(download_url, 10)
WHERE download_url LIKE '/dataset/%';

-- 2. 更新 datasets 表的各类URL字段（如有使用旧路径 /dataset/）
UPDATE datasets
SET download_url = SUBSTRING(download_url, 10)
WHERE download_url IS NOT NULL AND download_url LIKE '/dataset/%';

UPDATE datasets
SET image_url = SUBSTRING(image_url, 10)
WHERE image_url IS NOT NULL AND image_url LIKE '/dataset/%';

UPDATE datasets
SET intro_image_url = SUBSTRING(intro_image_url, 10)
WHERE intro_image_url IS NOT NULL AND intro_image_url LIKE '/dataset/%';

UPDATE datasets
SET preview_image_url = SUBSTRING(preview_image_url, 10)
WHERE preview_image_url IS NOT NULL AND preview_image_url LIKE '/dataset/%';

UPDATE datasets
SET visualization_url = SUBSTRING(visualization_url, 10)
WHERE visualization_url IS NOT NULL AND visualization_url LIKE '/dataset/%';

UPDATE datasets
SET documentation_url = SUBSTRING(documentation_url, 10)
WHERE documentation_url IS NOT NULL AND documentation_url LIKE '/dataset/%';

-- ============================================
-- 验证查询（执行后可取消注释确认结果）
-- ============================================

-- 查看 variables 表更新后的路径（应不再有 /dataset/ 前缀）
-- SELECT id, dataset_id, name, year, filename, download_url
-- FROM variables
-- LIMIT 20;

-- 查看 datasets 表更新后的路径
-- SELECT id, name, download_url, image_url, documentation_url
-- FROM datasets;
