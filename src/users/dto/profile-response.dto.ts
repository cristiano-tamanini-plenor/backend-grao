export class ProfileResponseDto {
  success: boolean;
  message: string;
  data: {
    id: number;
    name: string;
    email: string;
    type_user: string;
    avatar?: string;
    updated_at: Date;
  };
}

export class ProfileErrorResponseDto {
  success: boolean;
  message: string;
  errors?: {
    [key: string]: string[];
  };
}
