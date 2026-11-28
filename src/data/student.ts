/** The demo student the whole prototype is built around. */
export interface Student {
  firstName: string;
  fullName: string;
  programme: string;
  semester: number;
  section: string;
  campus: string;
}

export const student: Student = {
  firstName: "Abdullah",
  fullName: "Abdullah Khan",
  programme: "BSCS",
  semester: 4,
  section: "4B",
  campus: "FAST Lahore",
};
