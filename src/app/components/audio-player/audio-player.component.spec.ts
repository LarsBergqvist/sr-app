import { CommonModule } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { AudioPlayerComponent } from './audio-player.component';
import { PlayAudioMessage } from '../../messages/play-audio.message';
import { MessageBrokerService } from '../../services/message-broker.service';
import { SRApiService } from '../../services/srapi.service';
import { TranslationService } from '../../services/translation.service';
import { LoggingService } from '../../services/logging.service';

describe('AudioPlayerComponent', () => {
  let broker: MessageBrokerService;
  let fixture: ReturnType<typeof TestBed.createComponent<AudioPlayerComponent>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [AudioPlayerComponent],
      providers: [
        MessageBrokerService,
        { provide: SRApiService, useValue: { setCurrentlyPlaying: jasmine.createSpy('setCurrentlyPlaying') } },
        { provide: TranslationService, useValue: { translateWithArgs: (key: string) => key } },
        { provide: LoggingService, useValue: { logError: jasmine.createSpy('logError') } }
      ]
    }).compileComponents();

    broker = TestBed.inject(MessageBrokerService);
    fixture = TestBed.createComponent(AudioPlayerComponent);
    fixture.detectChanges();
  });

  it('sets the new stream URL before asking the browser to play it', () => {
    const audio = fixture.nativeElement.querySelector('audio') as HTMLAudioElement;
    const source = fixture.nativeElement.querySelector('source') as HTMLSourceElement;
    const streamUrl = 'https://example.com/live.mp3';
    spyOn(audio, 'load');
    spyOn(audio, 'play').and.callFake(() => {
      expect(source.src).toBe(streamUrl);
      return Promise.resolve();
    });

    broker.sendMessage(new PlayAudioMessage('Live station', streamUrl, undefined, 1));

    expect(audio.load).toHaveBeenCalled();
    expect(audio.play).toHaveBeenCalled();
  });
});
