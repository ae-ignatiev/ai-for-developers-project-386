package httpserver

import (
	"errors"
	"net/http"
	"time"

	"github.com/ae-ignatiev/ai-for-developers-project-386/internal/domain"
)

type meetingCreateRequest struct {
	ExpectedRevision int32         `json:"expectedRevision"`
	Start            time.Time     `json:"start"`
	DurationMinutes  int32         `json:"durationMinutes"`
	Title            string        `json:"title"`
	WisherName       string        `json:"wisherName"`
	Comment          string        `json:"comment"`
	Format           domain.Format `json:"format"`
	Location         string        `json:"location"`
}

type offlineMeetingConfirmation struct {
	ID              string        `json:"id"`
	Title           string        `json:"title"`
	WisherName      string        `json:"wisherName"`
	Comment         string        `json:"comment,omitempty"`
	Start           time.Time     `json:"start"`
	End             time.Time     `json:"end"`
	DurationMinutes int           `json:"durationMinutes"`
	Format          domain.Format `json:"format"`
	Location        string        `json:"location"`
}

func (s *server) createMeeting(w http.ResponseWriter, r *http.Request, token string) {
	if r.Method != http.MethodPost {
		writeMethodNotAllowed(w, r, "POST")
		return
	}
	if r.URL.RawQuery != "" {
		writeAPIError(w, r, http.StatusBadRequest, codeBadRequest, "Bad request")
		return
	}
	var request meetingCreateRequest
	if !readJSONRequest(w, r, &request) {
		return
	}
	meeting, err := s.store.CreateMeeting(token, domain.MeetingCreateInput{
		ExpectedRevision: int(request.ExpectedRevision),
		Start:            request.Start,
		DurationMinutes:  int(request.DurationMinutes),
		Title:            request.Title,
		WisherName:       request.WisherName,
		Comment:          request.Comment,
		Format:           request.Format,
		Location:         request.Location,
	})
	if err != nil {
		writeMeetingError(w, r, err)
		return
	}
	writeJSON(w, r, http.StatusCreated, offlineMeetingConfirmation{
		ID: meeting.ID, Title: meeting.Title, WisherName: meeting.WisherName, Comment: meeting.Comment,
		Start: meeting.Start, End: meeting.End, DurationMinutes: meeting.DurationMinutes,
		Format: meeting.Format, Location: meeting.Location,
	}, true)
}

func writeMeetingError(w http.ResponseWriter, r *http.Request, err error) {
	var validation *domain.ValidationError
	switch {
	case errors.Is(err, domain.ErrInvitationNotFound):
		writeAPIError(w, r, http.StatusNotFound, codeInvitationNotFound, "Invitation not found")
	case errors.Is(err, domain.ErrInvitationRevoked):
		writeAPIError(w, r, http.StatusGone, codeInvitationRevoked, "Invitation revoked")
	case errors.Is(err, domain.ErrInvitationStale):
		writeAPIError(w, r, http.StatusConflict, codeInvitationStale, "Invitation revision changed")
	case errors.Is(err, domain.ErrSlotUnavailable):
		writeAPIError(w, r, http.StatusConflict, codeSlotUnavailable, "Selected start is unavailable")
	case errors.As(err, &validation):
		fields := make([]fieldErrorResponse, 0, len(validation.Fields))
		for _, field := range validation.Fields {
			fields = append(fields, fieldErrorResponse{Path: field.Path, Code: field.Code})
		}
		writeValidationError(w, r, fields)
	default:
		writeInternalError(w, r)
	}
}
