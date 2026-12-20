export interface Mail {
  to: string;
  subject: string;
  text: string;
}

/** Port gửi email (lớp application chỉ biết interface này); bản thật thuộc Notification Center (MOD-14), chưa làm. */
export interface Mailer {
  send(mail: Mail): Promise<void>;
}
