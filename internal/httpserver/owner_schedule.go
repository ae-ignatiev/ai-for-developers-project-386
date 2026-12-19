package httpserver

import (
	"net/http"
	"net/url"
	"time"

	"github.com/ae-ignatiev/ai-for-developers-project-386/internal/domain"
)

type ownerScheduleResponse struct {
	OwnerTimeZone string                 `json:"ownerTimeZone"`
	CurrentDate   string                 `json:"currentDate"`
	Month         string                 `json:"month,omitempty"`
	Meetings      []ownerMeetingResponse `json:"meetings"`
}

type ownerMeetingResponse struct {
	offlineMeetingConfirmation
	InvitationID string `json:"invitationId"`
}

func (s *server) serveDashboard(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		writeMethodNotAllowed(w, r, "GET, HEAD")
		return
	}
	schedule, err := s.store.GetDashboard()
	writeOwnerSchedule(w, r, schedule, err)
}

func (s *server) serveCalendar(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		writeMethodNotAllowed(w, r, "GET, HEAD")
		return
	}
	month, ok := parseCalendarMonth(r.URL.RawQuery)
	if !ok {
		writeAPIError(w, r, http.StatusBadRequest, codeBadRequest, "Bad request")
		return
	}
	schedule, err := s.store.GetCalendar(month)
	writeOwnerSchedule(w, r, schedule, err)
}

func parseCalendarMonth(query string) (string, bool) {
	if query == "" {
		return "", true
	}
	values, err := url.ParseQuery(query)
	months := values["month"]
	if err != nil || len(values) != 1 || len(months) != 1 {
		return "", false
	}
	month := months[0]
	parsed, err := time.Parse("2006-01", month)
	return month, err == nil && parsed.Year() > 0 && parsed.Format("2006-01") == month
}

func writeOwnerSchedule(w http.ResponseWriter, r *http.Request, schedule domain.OwnerSchedule, err error) {
	if err != nil {
		writeInternalError(w, r)
		return
	}
	meetings := make([]ownerMeetingResponse, 0, len(schedule.Meetings))
	for _, meeting := range schedule.Meetings {
		meetings = append(meetings, ownerMeetingResponse{
			InvitationID: meeting.InvitationID,
			offlineMeetingConfirmation: offlineMeetingConfirmation{
				ID: meeting.ID, Title: meeting.Title, WisherName: meeting.WisherName, Comment: meeting.Comment,
				Start: meeting.Start, End: meeting.End, DurationMinutes: meeting.DurationMinutes,
				Format: meeting.Format, Location: meeting.Location,
			},
		})
	}
	writeJSON(w, r, http.StatusOK, ownerScheduleResponse{
		OwnerTimeZone: schedule.OwnerTimeZone, CurrentDate: schedule.CurrentDate,
		Month: schedule.Month, Meetings: meetings,
	}, true)
}
