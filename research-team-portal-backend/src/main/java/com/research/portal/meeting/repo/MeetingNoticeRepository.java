package com.research.portal.meeting.repo;

import com.research.portal.meeting.entity.MeetingNoticeEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeetingNoticeRepository extends JpaRepository<MeetingNoticeEntity, Long> {
    List<MeetingNoticeEntity> findAllByOrderByIsPinnedDescSortOrderAscMeetingTimeDescIdDesc();

    List<MeetingNoticeEntity> findByStatusOrderByIsPinnedDescSortOrderAscMeetingTimeDescIdDesc(String status);

    List<MeetingNoticeEntity> findByStatusOrderByIsPinnedDescSortOrderAscMeetingTimeDescIdDesc(String status, Pageable pageable);
}
