import React from 'react';
import { InvitationEngine } from '../InvitationEngine';

export const DynamicEngineTemplate = ({ data }: { data: any }) => {
  // If the data is already in the new structured format, use it directly
  if (data.sections && Array.isArray(data.sections)) {
    return <InvitationEngine data={data} />;
  }

  // Otherwise, map the legacy flat structure to the new engine structure
  // This is a bridge for existing invitations.
  const engineData = {
    config: {
      globalVideo: data.cover?.backgroundVideo || data.config?.globalVideo,
      overlayOpacity: data.config?.overlayOpacity ?? 0.6,
      primaryColor: data.config?.primaryColor || '#FFD700',
    },
    intro: data.intro || {
      names: data.groom?.name && data.bride?.name ? `${data.groom.name} & ${data.bride.name}` : undefined,
      photos: data.gallery?.images?.slice(0, 5),
    },
    sections: [
      {
        type: 'cover',
        fields: {
          names: data.groom?.name && data.bride?.name ? `${data.groom.name} & ${data.bride.name}` : undefined,
          date: data.event?.date,
          location: data.event?.locationName,
          title: data.cover?.title,
          scrollText: data.cover?.scrollText
        }
      },
      {
        type: 'quote',
        fields: {
          text: data.quote?.text,
          surah: data.quote?.surah,
          author: data.quote?.author
        }
      },
      {
        type: 'profile',
        fields: {
          side: 'groom',
          name: data.groom?.name,
          fullName: data.groom?.fullName,
          father: data.groom?.father,
          mother: data.groom?.mother,
          photo: data.groom?.photo,
          instagram: data.groom?.instagram,
          parentLabel: data.groom?.parentLabel,
          andLabel: data.groom?.andLabel,
          fatherPrefix: data.groom?.fatherPrefix,
          motherPrefix: data.groom?.motherPrefix
        }
      },
      {
        type: 'profile',
        fields: {
          side: 'bride',
          name: data.bride?.name,
          fullName: data.bride?.fullName,
          father: data.bride?.father,
          mother: data.bride?.mother,
          photo: data.bride?.photo,
          instagram: data.bride?.instagram,
          parentLabel: data.bride?.parentLabel,
          andLabel: data.bride?.andLabel,
          fatherPrefix: data.bride?.fatherPrefix,
          motherPrefix: data.bride?.motherPrefix
        }
      },
      {
        type: 'countdown',
        fields: {
          targetDate: data.countdown?.startTime || data.event?.date,
          title: data.countdown?.title,
          labels: data.countdown?.labels
        }
      },
      {
        type: 'event',
        fields: {
          title: data.event?.title,
          date: data.event?.date,
          time: data.event?.time,
          locationName: data.event?.locationName,
          address: data.event?.address,
          googleMapsUrl: data.event?.googleMapsUrl,
          dateLabel: data.event?.dateLabel,
          timeLabel: data.event?.timeLabel,
          locationLabel: data.event?.locationLabel,
          buttonText: data.event?.buttonText
        }
      },
      {
        type: 'gallery',
        fields: {
          title: data.gallery?.title,
          subtitle: data.gallery?.subtitle,
          images: data.gallery?.images
        }
      },
      {
        type: 'rsvp',
        fields: {
          title: data.rsvp?.title,
          description: data.rsvp?.description,
          successMessage: data.rsvp?.successMessage,
          buttonText: data.rsvp?.buttonText,
          namePlaceholder: data.rsvp?.namePlaceholder,
          messagePlaceholder: data.rsvp?.messagePlaceholder,
          attendanceOptions: data.rsvp?.attendanceOptions,
          fields: data.rsvp?.fields
        }
      },
      {
        type: 'closing',
        fields: {
          text: data.closing?.text,
          names: data.groom?.name && data.bride?.name ? `${data.groom.name} & ${data.bride.name}` : undefined,
          footerText: data.closing?.footerText,
          regardsLabel: data.closing?.regardsLabel
        }
      }
    ].filter(section => {
      // Basic validation: only include sections that have some data
      return Object.values(section.fields).some(val => val !== undefined && val !== null && val !== "");
    })
  };

  return <InvitationEngine data={engineData} />;
};
