import { describe, it, expect } from 'vitest';
import {
  HANGOUT_REQUESTS,
  BIRTHDAY_REMINDERS,
  EVENT_ANNOUNCEMENTS,
  getRandomHangoutRequest,
  getAllHangoutRequests,
  getRandomBirthdayReminder,
  getAllBirthdayReminders,
  getRandomEventAnnouncement,
  getAllEventAnnouncements,
  getFormattedSender,
  getTotalRequestCount,
} from '../../data/hangoutRequests';
import { MascotId, getMascotName } from '../../data/mascots';

describe('hangoutRequests data', () => {
  describe('HANGOUT_REQUESTS structure', () => {
    it('should have requests for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(HANGOUT_REQUESTS[mascotId]).toBeDefined();
        expect(Array.isArray(HANGOUT_REQUESTS[mascotId])).toBe(true);
      }
    });

    it('should have at least 5 hangout requests per mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(HANGOUT_REQUESTS[mascotId].length).toBeGreaterThanOrEqual(5);
      }
    });

    it('should have valid request structure with text and responses', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const request of HANGOUT_REQUESTS[mascotId]) {
          expect(typeof request.text).toBe('string');
          expect(request.text.length).toBeGreaterThan(0);
          expect(Array.isArray(request.responses)).toBe(true);
          expect(request.responses.length).toBeGreaterThanOrEqual(2);
        }
      }
    });
  });

  describe('BIRTHDAY_REMINDERS structure', () => {
    it('should have reminders for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(BIRTHDAY_REMINDERS[mascotId]).toBeDefined();
        expect(Array.isArray(BIRTHDAY_REMINDERS[mascotId])).toBe(true);
      }
    });

    it('should have at least 2 birthday reminders per mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(BIRTHDAY_REMINDERS[mascotId].length).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe('EVENT_ANNOUNCEMENTS structure', () => {
    it('should have announcements for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(EVENT_ANNOUNCEMENTS[mascotId]).toBeDefined();
        expect(Array.isArray(EVENT_ANNOUNCEMENTS[mascotId])).toBe(true);
      }
    });

    it('should have at least 1 event announcement per mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(EVENT_ANNOUNCEMENTS[mascotId].length).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe('Catbbi requests', () => {
    it('should have organization/cleaning themed requests', () => {
      const requests = HANGOUT_REQUESTS[MascotId.CATBBI];
      const hasOrganizationTheme = requests.some(
        (r) =>
          r.text.toLowerCase().includes('organiz') ||
          r.text.toLowerCase().includes('clean') ||
          r.text.toLowerCase().includes('schedule') ||
          r.text.toLowerCase().includes('rounds')
      );
      expect(hasOrganizationTheme).toBe(true);
    });
  });

  describe('Dalring requests', () => {
    it('should have shy and fishing/donut themed requests', () => {
      const requests = HANGOUT_REQUESTS[MascotId.DALRING];
      const hasShyTheme = requests.some(
        (r) =>
          r.text.includes('U-um') ||
          r.text.includes('um...') ||
          r.text.includes('I-if')
      );
      expect(hasShyTheme).toBe(true);

      const hasFishingOrDonutTheme = requests.some(
        (r) =>
          r.text.toLowerCase().includes('fish') ||
          r.text.toLowerCase().includes('donut') ||
          r.text.toLowerCase().includes('bak')
      );
      expect(hasFishingOrDonutTheme).toBe(true);
    });
  });

  describe('MyngMyng requests', () => {
    it('should have energetic exploring/mining themed requests', () => {
      const requests = HANGOUT_REQUESTS[MascotId.MYNGMYNG];
      const hasEnergeticTheme = requests.some(
        (r) =>
          r.text.includes('HAHA') ||
          r.text.includes('!') ||
          r.text.includes('FUN')
      );
      expect(hasEnergeticTheme).toBe(true);

      const hasExploringTheme = requests.some(
        (r) =>
          r.text.toLowerCase().includes('explor') ||
          r.text.toLowerCase().includes('mine') ||
          r.text.toLowerCase().includes('trail')
      );
      expect(hasExploringTheme).toBe(true);
    });
  });

  describe('Hantatpung requests', () => {
    it('should have mysterious/photo themed requests', () => {
      const requests = HANGOUT_REQUESTS[MascotId.HANTATPUNG];
      const hasMysteriousTheme = requests.some(
        (r) =>
          r.text.includes('...') ||
          r.text.toLowerCase().includes('photo') ||
          r.text.toLowerCase().includes('shadow') ||
          r.text.toLowerCase().includes('interesting')
      );
      expect(hasMysteriousTheme).toBe(true);
    });
  });

  describe('Samhani requests', () => {
    it('should have fish/sparkle themed requests', () => {
      const requests = HANGOUT_REQUESTS[MascotId.SAMHANI];
      const hasFishTheme = requests.some(
        (r) =>
          r.text.toLowerCase().includes('fish') ||
          r.text.toLowerCase().includes('antenna') ||
          r.text.toLowerCase().includes('shiny') ||
          r.text.toLowerCase().includes('sparkl')
      );
      expect(hasFishTheme).toBe(true);
    });
  });

  describe('Woonbaby requests', () => {
    it('should have enthusiastic friendship themed requests', () => {
      const requests = HANGOUT_REQUESTS[MascotId.WOONBABY];
      const hasEnthusiasticTheme = requests.some(
        (r) =>
          r.text.includes('!!') ||
          r.text.includes('PLEASE') ||
          r.text.toLowerCase().includes('friend')
      );
      expect(hasEnthusiasticTheme).toBe(true);
    });
  });

  describe('getRandomHangoutRequest', () => {
    it('should return a random request for valid mascot', () => {
      const request = getRandomHangoutRequest(MascotId.CATBBI);
      expect(request).not.toBeNull();
      expect(request?.text).toBeDefined();
      expect(request?.responses).toBeDefined();
    });

    it('should return null for invalid mascot', () => {
      const request = getRandomHangoutRequest('invalid' as MascotId);
      expect(request).toBeNull();
    });

    it('should return a request from the correct mascot pool', () => {
      const request = getRandomHangoutRequest(MascotId.DALRING);
      const validRequests = HANGOUT_REQUESTS[MascotId.DALRING];
      expect(validRequests).toContainEqual(request);
    });
  });

  describe('getAllHangoutRequests', () => {
    it('should return all requests for a mascot', () => {
      const requests = getAllHangoutRequests(MascotId.CATBBI);
      expect(requests).toEqual(HANGOUT_REQUESTS[MascotId.CATBBI]);
    });

    it('should return empty array for invalid mascot', () => {
      const requests = getAllHangoutRequests('invalid' as MascotId);
      expect(requests).toEqual([]);
    });
  });

  describe('getRandomBirthdayReminder', () => {
    it('should return a random reminder for valid mascot', () => {
      const reminder = getRandomBirthdayReminder(MascotId.MYNGMYNG);
      expect(reminder).not.toBeNull();
      expect(reminder?.text).toBeDefined();
      expect(reminder?.responses).toBeDefined();
    });

    it('should return null for invalid mascot', () => {
      const reminder = getRandomBirthdayReminder('invalid' as MascotId);
      expect(reminder).toBeNull();
    });
  });

  describe('getAllBirthdayReminders', () => {
    it('should return all reminders for a mascot', () => {
      const reminders = getAllBirthdayReminders(MascotId.WOONBABY);
      expect(reminders).toEqual(BIRTHDAY_REMINDERS[MascotId.WOONBABY]);
    });

    it('should return empty array for invalid mascot', () => {
      const reminders = getAllBirthdayReminders('invalid' as MascotId);
      expect(reminders).toEqual([]);
    });
  });

  describe('getRandomEventAnnouncement', () => {
    it('should return a random announcement for valid mascot', () => {
      const announcement = getRandomEventAnnouncement(MascotId.SAMHANI);
      expect(announcement).not.toBeNull();
      expect(announcement?.text).toBeDefined();
      expect(announcement?.responses).toBeDefined();
    });

    it('should return null for invalid mascot', () => {
      const announcement = getRandomEventAnnouncement('invalid' as MascotId);
      expect(announcement).toBeNull();
    });
  });

  describe('getAllEventAnnouncements', () => {
    it('should return all announcements for a mascot', () => {
      const announcements = getAllEventAnnouncements(MascotId.HANTATPUNG);
      expect(announcements).toEqual(EVENT_ANNOUNCEMENTS[MascotId.HANTATPUNG]);
    });

    it('should return empty array for invalid mascot', () => {
      const announcements = getAllEventAnnouncements('invalid' as MascotId);
      expect(announcements).toEqual([]);
    });
  });

  describe('getFormattedSender', () => {
    it('should return the mascot display name', () => {
      expect(getFormattedSender(MascotId.CATBBI)).toBe(getMascotName(MascotId.CATBBI));
      expect(getFormattedSender(MascotId.DALRING)).toBe(getMascotName(MascotId.DALRING));
    });
  });

  describe('getTotalRequestCount', () => {
    it('should return total count of all request types for a mascot', () => {
      const count = getTotalRequestCount(MascotId.CATBBI);
      const expected =
        HANGOUT_REQUESTS[MascotId.CATBBI].length +
        BIRTHDAY_REMINDERS[MascotId.CATBBI].length +
        EVENT_ANNOUNCEMENTS[MascotId.CATBBI].length;
      expect(count).toBe(expected);
    });

    it('should return 0 for invalid mascot', () => {
      const count = getTotalRequestCount('invalid' as MascotId);
      expect(count).toBe(0);
    });
  });

  describe('request quality', () => {
    it('should not have empty strings in requests', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const request of HANGOUT_REQUESTS[mascotId]) {
          expect(request.text.trim().length).toBeGreaterThan(0);
          for (const response of request.responses) {
            expect(response.trim().length).toBeGreaterThan(0);
          }
        }
      }
    });

    it('should have unique request texts within each mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        const texts = HANGOUT_REQUESTS[mascotId].map((r) => r.text);
        const uniqueTexts = new Set(texts);
        expect(uniqueTexts.size).toBe(texts.length);
      }
    });
  });
});
