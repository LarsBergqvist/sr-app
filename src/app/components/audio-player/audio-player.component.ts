import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PlayAudioMessage } from '../../messages/play-audio.message';
import { MessageBrokerService } from '../../services/message-broker.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SRApiService } from 'src/app/services/srapi.service';
import { ShowChannelDetailsMessage } from 'src/app/messages/show-channeldetails.message';
import { ShowEpisodeDetailsMessage } from 'src/app/messages/show-episodedetails.message';
import { TranslationService } from 'src/app/services/translation.service';
import { LoggingService } from 'src/app/services/logging.service';

@Component({
    selector: 'app-audio-player',
    templateUrl: './audio-player.component.html',
    styleUrls: ['./audio-player.component.scss'],
    standalone: false
})
export class AudioPlayerComponent implements OnInit {
  @ViewChild('audioPlayer', { static: true }) private audioPlayer: ElementRef<HTMLAudioElement>;
  @ViewChild('audioSource', { static: true }) private audioSource: ElementRef<HTMLSourceElement>;
  currentUrlToPlay = '';
  currentStation = '';
  private unsubscribe$ = new Subject();
  episodeId: number = undefined;
  channelId: number = undefined;
  prefixText: string = '';
  isPlaying = false;

  constructor(
    private readonly broker: MessageBrokerService,
    private readonly srApiService: SRApiService,
    private readonly translate: TranslationService,
    private readonly logging: LoggingService
  ) {}

  ngOnInit(): void {
    const messages = this.broker.getMessage();
    messages
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((message) => message instanceof PlayAudioMessage)
      )
      .subscribe((message: PlayAudioMessage) => {
        if (!message) return;
        if (!message.url) return;
        this.episodeId = message.episodeId;
        this.channelId = message.channelId;
        if (this.episodeId) {
          this.prefixText = this.translate.translateWithArgs('AudioPrefixEpisode') + ': ';
        } else if (this.channelId) {
          this.prefixText = this.translate.translateWithArgs('AudioPrefixChannel') + ': ';
        } else {
          this.prefixText = '';
        }
        const audio = this.audioPlayer.nativeElement;
        if (message.url === this.currentUrlToPlay) {
          if (audio?.paused) {
            this.play(audio);
          } else {
            audio?.pause();
            this.isPlaying = false;
          }
        } else {
          this.currentStation = message.title;
          this.currentUrlToPlay = message.url;
          this.audioSource.nativeElement.src = message.url;
          audio.load();
          this.play(audio);
        }
      });
  }

  private play(audio: HTMLAudioElement): void {
    audio.play().catch((error: unknown) => {
      const details = error instanceof Error ? error.message : String(error);
      this.logging.logError(`Audio playback failed: ${details}`);
      this.isPlaying = false;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next(undefined);
    this.unsubscribe$.complete();
  }

  onPlay() {
    this.srApiService.setCurrentlyPlaying(this.currentUrlToPlay);
    this.isPlaying = true;
  }

  onPause() {
    this.srApiService.setCurrentlyPlaying('');
    this.isPlaying = false;
  }

  onOpenDetails() {
    if (this.episodeId) {
      this.broker.sendMessage(new ShowEpisodeDetailsMessage(this.episodeId));
    } else if (this.channelId) {
      this.broker.sendMessage(new ShowChannelDetailsMessage(this.channelId));
    }
  }
}
