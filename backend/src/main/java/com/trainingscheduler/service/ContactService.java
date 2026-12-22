package com.trainingscheduler.service;

import com.trainingscheduler.dto.AdminDtos.ContactMessageView;
import com.trainingscheduler.dto.ContactRequest;
import com.trainingscheduler.exception.ApiException;
import java.util.List;
import com.trainingscheduler.entity.ContactMessage;
import com.trainingscheduler.repository.ContactMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private final ContactMessageRepository messages;

    public ContactService(ContactMessageRepository messages) {
        this.messages = messages;
    }

    @Transactional
    public void save(ContactRequest req) {
        ContactMessage m = new ContactMessage();
        m.setName(req.name().trim());
        m.setEmail(req.email().trim());
        m.setSubject(req.subject() == null || req.subject().isBlank() ? null : req.subject().trim());
        m.setMessage(req.message().trim());
        messages.save(m);
    }

    /** Every message, newest first, for the admin's Messages page. */
    @Transactional(readOnly = true)
    public List<ContactMessageView> list() {
        return messages.findAllByOrderByCreatedAtDesc().stream().map(ContactService::view).toList();
    }

    @Transactional
    public ContactMessageView setHandled(Long id, boolean handled) {
        ContactMessage m = find(id);
        m.setHandled(handled);
        return view(m);
    }

    @Transactional
    public void delete(Long id) {
        messages.delete(find(id));
    }

    public long countNew() {
        return messages.countNew();
    }

    private ContactMessage find(Long id) {
        return messages.findById(id).orElseThrow(() -> ApiException.notFound("Message not found."));
    }

    private static ContactMessageView view(ContactMessage m) {
        return new ContactMessageView(m.getId(), m.getName(), m.getEmail(), m.getSubject(), m.getMessage(),
                m.getCreatedAt(), m.isHandled());
    }
}
