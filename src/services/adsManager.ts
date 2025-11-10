import mobileAds, {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';
import { AD_UNIT_IDS } from '../constants';
import { storageService } from './storage';

class AdsManager {
  private interstitialAd: InterstitialAd | null = null;
  private rewardedAd: RewardedAd | null = null;
  private isInitialized: boolean = false;
  private interstitialLoaded: boolean = false;
  private rewardedLoaded: boolean = false;

  async initialize(): Promise<void> {
    try {
      await mobileAds().initialize();
      this.isInitialized = true;

      // Load ads
      this.loadInterstitialAd();
      this.loadRewardedAd();
    } catch (error) {
      console.error('Error initializing ads:', error);
    }
  }

  private loadInterstitialAd(): void {
    try {
      this.interstitialAd = InterstitialAd.createForAdRequest(AD_UNIT_IDS.INTERSTITIAL);

      this.interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
        this.interstitialLoaded = true;
      });

      this.interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
        this.interstitialLoaded = false;
        // Reload for next time
        this.loadInterstitialAd();
      });

      this.interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
        console.error('Interstitial ad error:', error);
        this.interstitialLoaded = false;
      });

      this.interstitialAd.load();
    } catch (error) {
      console.error('Error loading interstitial ad:', error);
    }
  }

  private loadRewardedAd(): void {
    try {
      this.rewardedAd = RewardedAd.createForAdRequest(AD_UNIT_IDS.REWARDED);

      this.rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
        this.rewardedLoaded = true;
      });

      this.rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, async (reward) => {
        console.log('User earned reward:', reward);
        // Mark that user watched rewarded ad
        await storageService.setRewardedAdStatus(true);
      });

      this.rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
        this.rewardedLoaded = false;
        // Reload for next time
        this.loadRewardedAd();
      });

      this.rewardedAd.addAdEventListener(AdEventType.ERROR, (error) => {
        console.error('Rewarded ad error:', error);
        this.rewardedLoaded = false;
      });

      this.rewardedAd.load();
    } catch (error) {
      console.error('Error loading rewarded ad:', error);
    }
  }

  async showInterstitialAd(): Promise<void> {
    try {
      if (this.interstitialAd && this.interstitialLoaded) {
        await this.interstitialAd.show();
      } else {
        console.log('Interstitial ad not loaded yet');
      }
    } catch (error) {
      console.error('Error showing interstitial ad:', error);
    }
  }

  async showRewardedAd(): Promise<boolean> {
    try {
      if (this.rewardedAd && this.rewardedLoaded) {
        await this.rewardedAd.show();
        return true;
      } else {
        console.log('Rewarded ad not loaded yet');
        return false;
      }
    } catch (error) {
      console.error('Error showing rewarded ad:', error);
      return false;
    }
  }

  isRewardedAdReady(): boolean {
    return this.rewardedLoaded;
  }

  getBannerAdUnitId(): string {
    return AD_UNIT_IDS.BANNER;
  }
}

export const adsManager = new AdsManager();
