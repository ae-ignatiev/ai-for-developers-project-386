package httpserver

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"net/http"
)

const maxRequestBodyBytes = 64 * 1024

type fieldErrorResponse struct {
	Path string `json:"path"`
	Code string `json:"code"`
}

type errorDetailResponse struct {
	Code        string               `json:"code"`
	Message     string               `json:"message"`
	FieldErrors []fieldErrorResponse `json:"fieldErrors,omitempty"`
}

type errorEnvelopeResponse struct {
	Error errorDetailResponse `json:"error"`
}

const (
	codeBadRequest           = "bad_request"
	codeInvitationNotFound   = "invitation_not_found"
	codeNotFound             = "not_found"
	codeMethodNotAllowed     = "method_not_allowed"
	codeInvitationStale      = "invitation_stale"
	codeInvitationRevoked    = "invitation_revoked"
	codeRequestTooLarge      = "request_too_large"
	codeUnsupportedMediaType = "unsupported_media_type"
	codeValidationFailed     = "validation_failed"
	codeInternalError        = "internal_error"
)

func writeJSON(w http.ResponseWriter, r *http.Request, status int, payload any, noStore bool) {
	data, err := json.Marshal(payload)
	if err != nil {
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}
	data = append(data, '\n')
	w.Header().Set("Content-Type", "application/json")
	if noStore {
		w.Header().Set("Cache-Control", "no-store")
	}
	w.WriteHeader(status)
	if r.Method != http.MethodHead {
		_, _ = w.Write(data)
	}
}

func writeAPIError(w http.ResponseWriter, r *http.Request, status int, code, message string) {
	writeJSON(w, r, status, errorEnvelopeResponse{Error: errorDetailResponse{Code: code, Message: message}}, true)
}

func writeMethodNotAllowed(w http.ResponseWriter, r *http.Request, allow string) {
	w.Header().Set("Allow", allow)
	writeAPIError(w, r, http.StatusMethodNotAllowed, codeMethodNotAllowed, "Method not allowed")
}

func writeInternalError(w http.ResponseWriter, r *http.Request) {
	writeAPIError(w, r, http.StatusInternalServerError, codeInternalError, "Internal server error")
}

func writeValidationError(w http.ResponseWriter, r *http.Request, fields []fieldErrorResponse) {
	writeJSON(w, r, http.StatusUnprocessableEntity, errorEnvelopeResponse{Error: errorDetailResponse{
		Code:        codeValidationFailed,
		Message:     "Request validation failed",
		FieldErrors: fields,
	}}, true)
}

// decodeStrictJSON accepts exactly one JSON object without duplicate keys,
// explicit nulls, unknown fields, or trailing data.
func decodeStrictJSON(data []byte, destination any) error {
	if len(bytes.TrimSpace(data)) == 0 {
		return errors.New("empty JSON body")
	}
	decoder := json.NewDecoder(bytes.NewReader(data))
	token, err := decoder.Token()
	if err != nil {
		return err
	}
	delim, ok := token.(json.Delim)
	if !ok || delim != '{' {
		return errors.New("JSON body must be an object")
	}
	if err := walkObject(decoder); err != nil {
		return err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		if err == nil {
			return errors.New("trailing JSON data")
		}
		return err
	}

	strict := json.NewDecoder(bytes.NewReader(data))
	strict.DisallowUnknownFields()
	if err := strict.Decode(destination); err != nil {
		return err
	}
	if err := strict.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		if err == nil {
			return errors.New("trailing JSON data")
		}
		return err
	}
	return nil
}

func walkObject(decoder *json.Decoder) error {
	seen := make(map[string]bool)
	for decoder.More() {
		token, err := decoder.Token()
		if err != nil {
			return err
		}
		key, ok := token.(string)
		if !ok {
			return errors.New("object key must be a string")
		}
		if seen[key] {
			return errors.New("duplicate JSON field")
		}
		seen[key] = true
		if err := walkValue(decoder); err != nil {
			return err
		}
	}
	token, err := decoder.Token()
	if err != nil {
		return err
	}
	if delim, ok := token.(json.Delim); !ok || delim != '}' {
		return errors.New("unterminated JSON object")
	}
	return nil
}

func walkArray(decoder *json.Decoder) error {
	for decoder.More() {
		if err := walkValue(decoder); err != nil {
			return err
		}
	}
	token, err := decoder.Token()
	if err != nil {
		return err
	}
	if delim, ok := token.(json.Delim); !ok || delim != ']' {
		return errors.New("unterminated JSON array")
	}
	return nil
}

func walkValue(decoder *json.Decoder) error {
	token, err := decoder.Token()
	if err != nil {
		return err
	}
	if token == nil {
		return errors.New("explicit null is not allowed")
	}
	delim, ok := token.(json.Delim)
	if ok {
		switch delim {
		case '{':
			return walkObject(decoder)
		case '[':
			return walkArray(decoder)
		default:
			return errors.New("unexpected JSON delimiter")
		}
	}
	return nil
}
