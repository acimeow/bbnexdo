import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../setup';
import { StoryFlags, SerializedStoryFlags } from '../../systems/StoryFlags';

describe('StoryFlags', () => {
  let storyFlags: StoryFlags;

  beforeEach(() => {
    StoryFlags.reset();
    storyFlags = StoryFlags.getInstance();
  });

  afterEach(() => {
    StoryFlags.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = StoryFlags.getInstance();
      const instance2 = StoryFlags.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = StoryFlags.getInstance();
      StoryFlags.reset();
      const instance2 = StoryFlags.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('flag management', () => {
    it('should set and get boolean flags', () => {
      storyFlags.setFlag('test_flag', true);
      expect(storyFlags.getFlag('test_flag')).toBe(true);
    });

    it('should set and get number flags', () => {
      storyFlags.setFlag('counter', 42);
      expect(storyFlags.getFlag('counter')).toBe(42);
    });

    it('should set and get string flags', () => {
      storyFlags.setFlag('name', 'test_value');
      expect(storyFlags.getFlag('name')).toBe('test_value');
    });

    it('should return undefined for non-existent flags', () => {
      expect(storyFlags.getFlag('nonexistent')).toBeUndefined();
    });

    it('should check hasFlag correctly', () => {
      storyFlags.setFlag('truthy', true);
      storyFlags.setFlag('falsy', false);
      storyFlags.setFlag('zero', 0);
      storyFlags.setFlag('empty', '');
      storyFlags.setFlag('number', 5);

      expect(storyFlags.hasFlag('truthy')).toBe(true);
      expect(storyFlags.hasFlag('falsy')).toBe(false);
      expect(storyFlags.hasFlag('zero')).toBe(false);
      expect(storyFlags.hasFlag('empty')).toBe(false);
      expect(storyFlags.hasFlag('number')).toBe(true);
      expect(storyFlags.hasFlag('nonexistent')).toBe(false);
    });

    it('should check isFlagValue correctly', () => {
      storyFlags.setFlag('test', 'value');
      expect(storyFlags.isFlagValue('test', 'value')).toBe(true);
      expect(storyFlags.isFlagValue('test', 'other')).toBe(false);
    });

    it('should get flag as boolean', () => {
      storyFlags.setFlag('truthy', true);
      storyFlags.setFlag('falsy', false);

      expect(storyFlags.getFlagBool('truthy')).toBe(true);
      expect(storyFlags.getFlagBool('falsy')).toBe(false);
      expect(storyFlags.getFlagBool('nonexistent')).toBe(false);
    });

    it('should get flag as number', () => {
      storyFlags.setFlag('number', 42);
      storyFlags.setFlag('string_num', '100');
      storyFlags.setFlag('bool', true);

      expect(storyFlags.getFlagNumber('number')).toBe(42);
      expect(storyFlags.getFlagNumber('string_num')).toBe(100);
      expect(storyFlags.getFlagNumber('bool')).toBe(1);
      expect(storyFlags.getFlagNumber('nonexistent')).toBe(0);
    });

    it('should get flag as string', () => {
      storyFlags.setFlag('string', 'hello');
      storyFlags.setFlag('number', 42);

      expect(storyFlags.getFlagString('string')).toBe('hello');
      expect(storyFlags.getFlagString('number')).toBe('42');
      expect(storyFlags.getFlagString('nonexistent')).toBe('');
    });

    it('should increment numeric flags', () => {
      storyFlags.setFlag('counter', 5);
      expect(storyFlags.incrementFlag('counter')).toBe(6);
      expect(storyFlags.incrementFlag('counter', 10)).toBe(16);
    });

    it('should increment from zero for new flags', () => {
      expect(storyFlags.incrementFlag('new_counter')).toBe(1);
    });

    it('should delete flags', () => {
      storyFlags.setFlag('to_delete', true);
      expect(storyFlags.hasFlag('to_delete')).toBe(true);

      storyFlags.deleteFlag('to_delete');
      expect(storyFlags.hasFlag('to_delete')).toBe(false);
    });

    it('should get all flags', () => {
      storyFlags.setFlag('flag1', true);
      storyFlags.setFlag('flag2', 42);

      const allFlags = storyFlags.getAllFlags();
      expect(allFlags.get('flag1')).toBe(true);
      expect(allFlags.get('flag2')).toBe(42);
    });
  });

  describe('event completion', () => {
    it('should complete events', () => {
      storyFlags.completeEvent('event1');
      expect(storyFlags.isEventCompleted('event1')).toBe(true);
    });

    it('should not double-complete events', () => {
      let emitCount = 0;
      storyFlags.events.on('eventCompleted', () => emitCount++);

      storyFlags.completeEvent('event1');
      storyFlags.completeEvent('event1');

      expect(emitCount).toBe(1);
    });

    it('should get all completed events', () => {
      storyFlags.completeEvent('event1');
      storyFlags.completeEvent('event2');

      const completed = storyFlags.getCompletedEvents();
      expect(completed).toContain('event1');
      expect(completed).toContain('event2');
      expect(completed.length).toBe(2);
    });

    it('should count completed events', () => {
      expect(storyFlags.getCompletedEventCount()).toBe(0);

      storyFlags.completeEvent('event1');
      storyFlags.completeEvent('event2');

      expect(storyFlags.getCompletedEventCount()).toBe(2);
    });
  });

  describe('secrets', () => {
    it('should find secrets', () => {
      storyFlags.findSecret('secret1');
      expect(storyFlags.hasFoundSecret('secret1')).toBe(true);
    });

    it('should not double-find secrets', () => {
      let emitCount = 0;
      storyFlags.events.on('secretFound', () => emitCount++);

      storyFlags.findSecret('secret1');
      storyFlags.findSecret('secret1');

      expect(emitCount).toBe(1);
    });

    it('should get all found secrets', () => {
      storyFlags.findSecret('secret1');
      storyFlags.findSecret('secret2');

      const secrets = storyFlags.getFoundSecrets();
      expect(secrets).toContain('secret1');
      expect(secrets).toContain('secret2');
    });

    it('should count found secrets', () => {
      expect(storyFlags.getSecretCount()).toBe(0);

      storyFlags.findSecret('secret1');
      expect(storyFlags.getSecretCount()).toBe(1);
    });
  });

  describe('player choices', () => {
    it('should record choices', () => {
      storyFlags.recordChoice('event1', 'choice_a');
      expect(storyFlags.getChoice('event1')).toBe('choice_a');
    });

    it('should check if specific choice was made', () => {
      storyFlags.recordChoice('event1', 'choice_a');

      expect(storyFlags.madeChoice('event1', 'choice_a')).toBe(true);
      expect(storyFlags.madeChoice('event1', 'choice_b')).toBe(false);
    });

    it('should get all choices', () => {
      storyFlags.recordChoice('event1', 'choice_a');
      storyFlags.recordChoice('event2', 'choice_b');

      const choices = storyFlags.getAllChoices();
      expect(choices.get('event1')).toBe('choice_a');
      expect(choices.get('event2')).toBe('choice_b');
    });
  });

  describe('conditional checks', () => {
    it('should check multiple conditions', () => {
      storyFlags.setFlag('flag1', true);
      storyFlags.setFlag('flag2', 'value');
      storyFlags.completeEvent('event1');
      storyFlags.findSecret('secret1');
      storyFlags.recordChoice('choice_event', 'option_a');

      const result = storyFlags.checkConditions({
        flags: { flag1: true, flag2: 'value' },
        events: ['event1'],
        secrets: ['secret1'],
        choices: { choice_event: 'option_a' },
      });

      expect(result).toBe(true);
    });

    it('should fail if flag condition not met', () => {
      storyFlags.setFlag('flag1', false);

      const result = storyFlags.checkConditions({
        flags: { flag1: true },
      });

      expect(result).toBe(false);
    });

    it('should fail if event condition not met', () => {
      const result = storyFlags.checkConditions({
        events: ['uncompleted_event'],
      });

      expect(result).toBe(false);
    });

    it('should fail if secret condition not met', () => {
      const result = storyFlags.checkConditions({
        secrets: ['unfound_secret'],
      });

      expect(result).toBe(false);
    });

    it('should fail if choice condition not met', () => {
      storyFlags.recordChoice('event1', 'option_b');

      const result = storyFlags.checkConditions({
        choices: { event1: 'option_a' },
      });

      expect(result).toBe(false);
    });

    it('should pass with no conditions', () => {
      expect(storyFlags.checkConditions({})).toBe(true);
    });
  });

  describe('serialization', () => {
    it('should serialize all data', () => {
      storyFlags.setFlag('flag1', true);
      storyFlags.setFlag('flag2', 42);
      storyFlags.completeEvent('event1');
      storyFlags.findSecret('secret1');
      storyFlags.recordChoice('choice_event', 'option_a');

      const serialized = storyFlags.serialize();

      expect(serialized.flags['flag1']).toBe(true);
      expect(serialized.flags['flag2']).toBe(42);
      expect(serialized.completedEvents).toContain('event1');
      expect(serialized.secretsFound).toContain('secret1');
      expect(serialized.choicesMade['choice_event']).toBe('option_a');
    });

    it('should deserialize all data', () => {
      const data: SerializedStoryFlags = {
        flags: { flag1: true, flag2: 'value' },
        completedEvents: ['event1', 'event2'],
        secretsFound: ['secret1'],
        choicesMade: { event1: 'choice_a' },
      };

      storyFlags.deserialize(data);

      expect(storyFlags.getFlag('flag1')).toBe(true);
      expect(storyFlags.getFlag('flag2')).toBe('value');
      expect(storyFlags.isEventCompleted('event1')).toBe(true);
      expect(storyFlags.isEventCompleted('event2')).toBe(true);
      expect(storyFlags.hasFoundSecret('secret1')).toBe(true);
      expect(storyFlags.getChoice('event1')).toBe('choice_a');
    });

    it('should clear existing data on deserialize', () => {
      storyFlags.setFlag('old_flag', true);
      storyFlags.completeEvent('old_event');

      storyFlags.deserialize({
        flags: { new_flag: true },
        completedEvents: ['new_event'],
        secretsFound: [],
        choicesMade: {},
      });

      expect(storyFlags.hasFlag('old_flag')).toBe(false);
      expect(storyFlags.isEventCompleted('old_event')).toBe(false);
      expect(storyFlags.hasFlag('new_flag')).toBe(true);
    });
  });

  describe('events', () => {
    it('should emit flagChanged event', () => {
      let emitted = false;
      storyFlags.events.on('flagChanged', (data: any) => {
        expect(data.flag).toBe('test');
        expect(data.value).toBe(true);
        emitted = true;
      });

      storyFlags.setFlag('test', true);
      expect(emitted).toBe(true);
    });

    it('should emit eventCompleted event', () => {
      let emitted = false;
      storyFlags.events.on('eventCompleted', (eventId: string) => {
        expect(eventId).toBe('test_event');
        emitted = true;
      });

      storyFlags.completeEvent('test_event');
      expect(emitted).toBe(true);
    });

    it('should emit secretFound event', () => {
      let emitted = false;
      storyFlags.events.on('secretFound', (secretId: string) => {
        expect(secretId).toBe('test_secret');
        emitted = true;
      });

      storyFlags.findSecret('test_secret');
      expect(emitted).toBe(true);
    });

    it('should emit choiceMade event', () => {
      let emitted = false;
      storyFlags.events.on('choiceMade', (data: any) => {
        expect(data.eventId).toBe('event1');
        expect(data.choiceId).toBe('choice_a');
        emitted = true;
      });

      storyFlags.recordChoice('event1', 'choice_a');
      expect(emitted).toBe(true);
    });
  });

  describe('cleanup', () => {
    it('should clear all data', () => {
      storyFlags.setFlag('flag1', true);
      storyFlags.completeEvent('event1');
      storyFlags.findSecret('secret1');
      storyFlags.recordChoice('event1', 'choice_a');

      storyFlags.clear();

      expect(storyFlags.getAllFlags().size).toBe(0);
      expect(storyFlags.getCompletedEventCount()).toBe(0);
      expect(storyFlags.getSecretCount()).toBe(0);
      expect(storyFlags.getAllChoices().size).toBe(0);
    });
  });
});
