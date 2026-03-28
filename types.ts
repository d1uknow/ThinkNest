
export enum AppRole {
  NONE = 'NONE',
  CHILD = 'CHILD',
  PARENT = 'PARENT'
}

export enum ChildAgeGroup {
  LITTLE = '4-7',
  MIDDLE = '8-11',
  TEEN = '12-14'
}

export enum AppView {
  LANDING = 'LANDING',
  CHILD_AGE_SELECT = 'CHILD_AGE_SELECT',
  CHILD_DASHBOARD = 'CHILD_DASHBOARD',
  ACTIVITY_STORY = 'ACTIVITY_STORY',
  ACTIVITY_OBSERVATION = 'ACTIVITY_OBSERVATION',
  ACTIVITY_CARE = 'ACTIVITY_CARE',
  ACTIVITY_BRAIN = 'ACTIVITY_BRAIN',
  ACTIVITY_ASK_AI = 'ACTIVITY_ASK_AI',
  ACTIVITY_VOICE = 'ACTIVITY_VOICE',
  ACTIVITY_GAME_ZONE = 'ACTIVITY_GAME_ZONE',
  PARENT_DASHBOARD = 'PARENT_DASHBOARD',
}

export enum Language {
  ENGLISH = 'English',
  HINDI = 'Hindi'
}

export interface Activity {
  id: string;
  title: string;
  icon: any;
  color: string;
  description: string;
  view: AppView;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isMedia?: boolean;
}
