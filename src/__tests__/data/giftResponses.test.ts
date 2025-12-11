import { describe, it, expect } from 'vitest';
import {
  GIFT_RESPONSES,
  BIRTHDAY_GIFT_RESPONSES,
  ALREADY_GIFTED_RESPONSES,
  getGiftResponse,
  getBirthdayGiftResponse,
  getAlreadyGiftedResponse,
} from '../../data/giftResponses';
import { MascotId, GiftPreference } from '../../data/mascots';

describe('giftResponses data', () => {
  describe('GIFT_RESPONSES', () => {
    it('should have responses for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(GIFT_RESPONSES[mascotId]).toBeDefined();
      }
    });

    it('should have responses for all gift preferences per mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const preference of Object.values(GiftPreference)) {
          expect(GIFT_RESPONSES[mascotId][preference]).toBeDefined();
          expect(GIFT_RESPONSES[mascotId][preference].text).toBeTruthy();
        }
      }
    });

    it('should have unique responses for Catbbi', () => {
      expect(GIFT_RESPONSES[MascotId.CATBBI][GiftPreference.LOVED].text).toContain(
        'exactly what I needed'
      );
      expect(GIFT_RESPONSES[MascotId.CATBBI][GiftPreference.HATED].text).toContain(
        'twitch'
      );
    });

    it('should have unique responses for Dalring', () => {
      expect(GIFT_RESPONSES[MascotId.DALRING][GiftPreference.LOVED].text).toContain(
        'hugs donut'
      );
    });

    it('should have unique responses for MyngMyng', () => {
      expect(GIFT_RESPONSES[MascotId.MYNGMYNG][GiftPreference.LOVED].text).toContain(
        'DUDE'
      );
    });

    it('should have unique responses for Hantatpung', () => {
      expect(GIFT_RESPONSES[MascotId.HANTATPUNG][GiftPreference.LOVED].text).toContain(
        'sunglasses'
      );
    });

    it('should have unique responses for Samhani', () => {
      expect(GIFT_RESPONSES[MascotId.SAMHANI][GiftPreference.LOVED].text).toContain(
        'SPARKLE'
      );
    });

    it('should have unique responses for Woonbaby', () => {
      expect(GIFT_RESPONSES[MascotId.WOONBABY][GiftPreference.LOVED].text).toContain(
        'HEART IS SO FULL'
      );
    });

    it('should have emotes for all responses', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const preference of Object.values(GiftPreference)) {
          expect(GIFT_RESPONSES[mascotId][preference].emote).toBeDefined();
        }
      }
    });
  });

  describe('BIRTHDAY_GIFT_RESPONSES', () => {
    it('should have birthday responses for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(BIRTHDAY_GIFT_RESPONSES[mascotId]).toBeDefined();
        expect(BIRTHDAY_GIFT_RESPONSES[mascotId].text).toBeTruthy();
        expect(BIRTHDAY_GIFT_RESPONSES[mascotId].emote).toBe('love');
      }
    });

    it('should mention birthday in responses', () => {
      expect(BIRTHDAY_GIFT_RESPONSES[MascotId.CATBBI].text).toContain('birthday');
      expect(BIRTHDAY_GIFT_RESPONSES[MascotId.DALRING].text).toContain('birthday');
      expect(BIRTHDAY_GIFT_RESPONSES[MascotId.MYNGMYNG].text).toContain('BIRTHDAY');
    });
  });

  describe('ALREADY_GIFTED_RESPONSES', () => {
    it('should have already gifted responses for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(ALREADY_GIFTED_RESPONSES[mascotId]).toBeDefined();
        expect(ALREADY_GIFTED_RESPONSES[mascotId]).toBeTruthy();
      }
    });

    it('should indicate gift limit reached', () => {
      expect(ALREADY_GIFTED_RESPONSES[MascotId.CATBBI]).toContain('already');
      expect(ALREADY_GIFTED_RESPONSES[MascotId.HANTATPUNG]).toContain('One per day');
    });
  });

  describe('getGiftResponse', () => {
    it('should return correct response for mascot and preference', () => {
      const response = getGiftResponse(MascotId.CATBBI, GiftPreference.LOVED);
      expect(response.text).toBe(GIFT_RESPONSES[MascotId.CATBBI][GiftPreference.LOVED].text);
      expect(response.emote).toBe('love');
    });

    it('should return different responses for different preferences', () => {
      const loved = getGiftResponse(MascotId.DALRING, GiftPreference.LOVED);
      const hated = getGiftResponse(MascotId.DALRING, GiftPreference.HATED);
      expect(loved.text).not.toBe(hated.text);
      expect(loved.emote).not.toBe(hated.emote);
    });
  });

  describe('getBirthdayGiftResponse', () => {
    it('should return birthday response for mascot', () => {
      const response = getBirthdayGiftResponse(MascotId.WOONBABY);
      expect(response.text).toContain('BIRTHDAY');
      expect(response.emote).toBe('love');
    });
  });

  describe('getAlreadyGiftedResponse', () => {
    it('should return already gifted response for mascot', () => {
      const response = getAlreadyGiftedResponse(MascotId.MYNGMYNG);
      expect(response).toContain('already');
    });
  });
});
