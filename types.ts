export interface TattooWork {
  id: string;
  url: string;
  title: string;
  category: 'work' | 'sketch';
  dateAdded: number;
}

export interface ImgBBResponse {
  data: {
    id: string;
    url: string;
    delete_url: string;
    display_url: string;
  };
  success: boolean;
  status: number;
}

export enum ViewState {
  PUBLIC = 'PUBLIC',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
}
