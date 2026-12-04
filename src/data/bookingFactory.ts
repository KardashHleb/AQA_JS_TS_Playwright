import { faker } from '@faker-js/faker';
import type { Booking } from '@schemas/booking.schema';

const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * Builds a valid booking with random data. Any field can be overridden:
 * buildBooking({ firstname: 'Jim', depositpaid: false })
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const checkin = faker.date.soon({ days: 60 });
  const checkout = faker.date.soon({ days: 14, refDate: checkin });

  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 5000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: toIsoDate(checkin),
      checkout: toIsoDate(checkout),
    },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Airport transfer', 'Extra bed']),
    ...overrides,
  };
}
