-- ============================================
-- Lai_mouthly_0.5 数据集导入 SQL
-- 基于目录 d:/colm/data/dataset/Lai_mouthly_0.5 实际扫描生成
-- 路径格式采用迁移后的相对路径: <dataset>/<year>/<file>
-- 生成时间: 2026-05-12
-- ============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 数据集主记录
-- 说明:
-- 1. dataset_id 使用目录名 Lai_mouthly_0.5，确保与物理路径一致
-- 2. 变量名按文件命名统一为 lai_monthly_0.5
INSERT INTO datasets (
    id,
    name,
    description,
    resolution,
    start_year,
    end_year
) VALUES (
    'Lai_mouthly_0.5',
    'Lai_mouthly_0.5',
    'Monthly LAI dataset at 0.5 resolution',
    '0.5',
    2000,
    2020
)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description),
    resolution = VALUES(resolution),
    start_year = VALUES(start_year),
    end_year = VALUES(end_year);

-- 变量文件记录
INSERT INTO variables (
    dataset_id,
    name,
    year,
    filename,
    size,
    download_url
) VALUES
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2000, 'lai_monthly_0.5_2000.nc', 2828779, 'Lai_mouthly_0.5/2000/lai_monthly_0.5_2000.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2001, 'lai_monthly_0.5_2001.nc', 2831790, 'Lai_mouthly_0.5/2001/lai_monthly_0.5_2001.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2002, 'lai_monthly_0.5_2002.nc', 2832581, 'Lai_mouthly_0.5/2002/lai_monthly_0.5_2002.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2003, 'lai_monthly_0.5_2003.nc', 2833226, 'Lai_mouthly_0.5/2003/lai_monthly_0.5_2003.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2004, 'lai_monthly_0.5_2004.nc', 2832858, 'Lai_mouthly_0.5/2004/lai_monthly_0.5_2004.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2005, 'lai_monthly_0.5_2005.nc', 2833080, 'Lai_mouthly_0.5/2005/lai_monthly_0.5_2005.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2006, 'lai_monthly_0.5_2006.nc', 2832637, 'Lai_mouthly_0.5/2006/lai_monthly_0.5_2006.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2007, 'lai_monthly_0.5_2007.nc', 2830830, 'Lai_mouthly_0.5/2007/lai_monthly_0.5_2007.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2008, 'lai_monthly_0.5_2008.nc', 2832251, 'Lai_mouthly_0.5/2008/lai_monthly_0.5_2008.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2009, 'lai_monthly_0.5_2009.nc', 2832134, 'Lai_mouthly_0.5/2009/lai_monthly_0.5_2009.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2010, 'lai_monthly_0.5_2010.nc', 2833292, 'Lai_mouthly_0.5/2010/lai_monthly_0.5_2010.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2011, 'lai_monthly_0.5_2011.nc', 2833117, 'Lai_mouthly_0.5/2011/lai_monthly_0.5_2011.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2012, 'lai_monthly_0.5_2012.nc', 2832349, 'Lai_mouthly_0.5/2012/lai_monthly_0.5_2012.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2013, 'lai_monthly_0.5_2013.nc', 2832779, 'Lai_mouthly_0.5/2013/lai_monthly_0.5_2013.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2014, 'lai_monthly_0.5_2014.nc', 2832824, 'Lai_mouthly_0.5/2014/lai_monthly_0.5_2014.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2015, 'lai_monthly_0.5_2015.nc', 2833192, 'Lai_mouthly_0.5/2015/lai_monthly_0.5_2015.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2016, 'lai_monthly_0.5_2016.nc', 2832449, 'Lai_mouthly_0.5/2016/lai_monthly_0.5_2016.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2017, 'lai_monthly_0.5_2017.nc', 2833452, 'Lai_mouthly_0.5/2017/lai_monthly_0.5_2017.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2018, 'lai_monthly_0.5_2018.nc', 2832684, 'Lai_mouthly_0.5/2018/lai_monthly_0.5_2018.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2019, 'lai_monthly_0.5_2019.nc', 2833522, 'Lai_mouthly_0.5/2019/lai_monthly_0.5_2019.nc'),
    ('Lai_mouthly_0.5', 'lai_monthly_0.5', 2020, 'lai_monthly_0.5_2020.nc', 2831579, 'Lai_mouthly_0.5/2020/lai_monthly_0.5_2020.nc')
ON DUPLICATE KEY UPDATE
    filename = VALUES(filename),
    size = VALUES(size),
    download_url = VALUES(download_url);

SET FOREIGN_KEY_CHECKS = 1;

-- 可选校验
-- SELECT * FROM datasets WHERE id = 'Lai_mouthly_0.5';
-- SELECT dataset_id, name, year, filename, size, download_url
-- FROM variables
-- WHERE dataset_id = 'Lai_mouthly_0.5'
-- ORDER BY year;
