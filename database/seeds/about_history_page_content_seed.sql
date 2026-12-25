-- ===============================================
-- About / History page content seed
-- Uses shared page_contents storage and generic page content APIs.
-- Page key:
--   - about-history
-- ===============================================

INSERT INTO `page_contents` (`page_key`, `draft_content_json`, `published_content_json`, `published`)
VALUES
(
  'about-history',
  '{
    "version": 1,
    "timeline": {
      "cn": [
        {
          "label": "2008",
          "imageUrl": "/2008.jpg",
          "alt": "2008 年团队历史影像"
        },
        {
          "label": "2013",
          "imageUrl": "/group_photo_2013.jpg",
          "alt": "2013 年团队合影"
        },
        {
          "label": "2016a",
          "imageUrl": "/group_photo_2016a.jpg",
          "alt": "2016 年团队活动影像 A"
        },
        {
          "label": "2016b",
          "imageUrl": "/group_photo_2016b.jpg",
          "alt": "2016 年团队活动影像 B"
        }
      ],
      "en": [
        {
          "label": "2008",
          "imageUrl": "/2008.jpg",
          "alt": "Research group archive image from 2008"
        },
        {
          "label": "2013",
          "imageUrl": "/group_photo_2013.jpg",
          "alt": "Research group photo from 2013"
        },
        {
          "label": "2016a",
          "imageUrl": "/group_photo_2016a.jpg",
          "alt": "Research group activity image A from 2016"
        },
        {
          "label": "2016b",
          "imageUrl": "/group_photo_2016b.jpg",
          "alt": "Research group activity image B from 2016"
        }
      ]
    }
  }',
  '{
    "version": 1,
    "timeline": {
      "cn": [
        {
          "label": "2008",
          "imageUrl": "/2008.jpg",
          "alt": "2008 年团队历史影像"
        },
        {
          "label": "2013",
          "imageUrl": "/group_photo_2013.jpg",
          "alt": "2013 年团队合影"
        },
        {
          "label": "2016a",
          "imageUrl": "/group_photo_2016a.jpg",
          "alt": "2016 年团队活动影像 A"
        },
        {
          "label": "2016b",
          "imageUrl": "/group_photo_2016b.jpg",
          "alt": "2016 年团队活动影像 B"
        }
      ],
      "en": [
        {
          "label": "2008",
          "imageUrl": "/2008.jpg",
          "alt": "Research group archive image from 2008"
        },
        {
          "label": "2013",
          "imageUrl": "/group_photo_2013.jpg",
          "alt": "Research group photo from 2013"
        },
        {
          "label": "2016a",
          "imageUrl": "/group_photo_2016a.jpg",
          "alt": "Research group activity image A from 2016"
        },
        {
          "label": "2016b",
          "imageUrl": "/group_photo_2016b.jpg",
          "alt": "Research group activity image B from 2016"
        }
      ]
    }
  }',
  1
)
ON DUPLICATE KEY UPDATE
  `draft_content_json` = VALUES(`draft_content_json`),
  `published_content_json` = VALUES(`published_content_json`),
  `published` = VALUES(`published`);
