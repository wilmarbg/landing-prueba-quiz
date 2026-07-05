// Espejo de la tabla `leads`. contact_channel tiene CHECK ('email','whatsapp').
export type ContactChannel = "email" | "whatsapp";

export type Lead = {
  id: string;
  session_id: string | null;
  result_id: string | null;
  full_name: string;
  contact_channel: ContactChannel;
  contact_value: string;
  career_interest: string | null;
  consent: boolean;
  consent_at: Date | null;
  created_at: Date;
};

// Datos para el upsert de lead. consent_at lo deriva la BD de consent;
// id y created_at los maneja la BD.
export type NewLead = {
  session_id: string | null;
  result_id: string | null;
  full_name: string;
  contact_channel: ContactChannel;
  contact_value: string;
  career_interest: string | null;
  consent: boolean;
};
