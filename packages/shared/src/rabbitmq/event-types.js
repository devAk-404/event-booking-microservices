"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventType = void 0;
var EventType;
(function (EventType) {
    EventType["BOOKING_CREATED"] = "BOOKING_CREATED";
    EventType["BOOKING_CONFIRMED"] = "BOOKING_CONFIRMED";
    EventType["BOOKING_CANCELLED"] = "BOOKING_CANCELLED";
    EventType["EVENT_CREATED"] = "EVENT_CREATED";
    EventType["EVENT_UPDATED"] = "EVENT_UPDATED";
    EventType["EVENT_DELETED"] = "EVENT_DELETED";
    EventType["EVENT_PUBLISHED"] = "EVENT_PUBLISHED";
})(EventType || (exports.EventType = EventType = {}));
