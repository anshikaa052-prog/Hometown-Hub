
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";
import "./EventDetail.css";

function EventDetail() {
  const { eventId } = useParams();

  const [event, setEvent] = useState(null);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  const fetchEvent = async () => {
    try {
      setLoading(true);
      setError("");

      const [eventResponse, userResponse] = await Promise.all([
        API.get(`/events/${eventId}`),
        API.get("/test/protected"),
      ]);

      setEvent(eventResponse.data.event);

      const currentUser =
        userResponse.data.user || userResponse.data;

      const currentUserId =
        currentUser.userId ||
        currentUser._id ||
        currentUser.id;

      setUserId(currentUserId);
    } catch (err) {
      console.error("Failed to load event:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load event details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const isJoined = event?.attendees?.some((attendee) => {
    const attendeeId =
      typeof attendee === "object"
        ? attendee._id
        : attendee;

    return String(attendeeId) === String(userId);
  });

  const isCreator =
    String(event?.createdBy?._id) === String(userId);

  const handleJoinEvent = async () => {
    try {
      setJoining(true);

      const response = await API.post(
        `/events/${eventId}/join`
      );

      setEvent(response.data.event);

      alert(
        response.data.message || "Joined event successfully"
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to join event."
      );
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveEvent = async () => {
    try {
      setJoining(true);

      const response = await API.post(
        `/events/${eventId}/leave`
      );

      setEvent(response.data.event);

      alert(
        response.data.message || "You have left the event."
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to leave event."
      );
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="event-detail-loading">
        Loading event details...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="event-detail-error">
        <h2>Unable to Load Event</h2>
        <p>{error || "Event not found."}</p>
        <Link to="/events">Back to Events</Link>
      </div>
    );
  }

  return (
    <main className="event-detail-page">
      <div className="event-detail-container">
        <Link to="/events" className="event-back-link">
          ← Back to Events
        </Link>

        <section className="event-detail-card">
          <h1>{event.title}</h1>

          {event.coverImage && (
            <img
              src={event.coverImage}
              alt={`${event.title} cover`}
              className="event-detail-cover"
            />
          )}

          <div className="event-detail-info">
            <p>
              <strong>Description:</strong>{" "}
              {event.description || "No description available"}
            </p>

            <p>
              <strong>Date:</strong> {event.date}
            </p>

            <p>
              <strong>Time:</strong> {event.time}
            </p>

            <p>
              <strong>Location:</strong> {event.location}
            </p>

            <p>
              <strong>Community:</strong>{" "}
              {event.community?.name || "Community"}
            </p>

            <p>
              <strong>Created By:</strong>{" "}
              {event.createdBy?.name || "Unknown"}
            </p>
          </div>

          {!isCreator && (
            <div className="event-detail-actions">
              <button
                type="button"
                className={`event-rsvp-button ${
                  isJoined ? "leave" : ""
                }`}
                onClick={
                  isJoined
                    ? handleLeaveEvent
                    : handleJoinEvent
                }
                disabled={joining}
              >
                {joining
                  ? "Please wait..."
                  : isJoined
                    ? "Leave Event"
                    : "Join Event"}
              </button>
            </div>
          )}

          <section className="event-attendees-section">
            <h2>
              Attendees ({event.attendees?.length || 0})
            </h2>

            {isCreator ? (
              event.attendees?.length > 0 ? (
                <ul className="event-attendee-list">
                  {event.attendees.map((attendee) => (
                    <li key={attendee._id}>
                      {attendee.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="event-attendee-note">
                  No attendees yet. Be the first to join!
                </p>
              )
            ) : (
              <p className="event-attendee-note">
                Attendee details are visible only to the event creator.
              </p>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}

export default EventDetail;
