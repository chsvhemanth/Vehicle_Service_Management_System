 # AutoTrack Frontend

This repository contains the Angular frontend for the AutoTrack Vehicle Service Management system.
It includes login, signup, role-based routing for customers, service agents, and admins, and client-side form validation.

## Email validation implementation

Email validation is enforced in the signup workflow for `CUSTOMER` accounts.
The frontend implementation includes:

- `src/app/pages/signup/signup.component.html`
	- the customer email input is rendered as `<input type="email" ... />`
	- this ensures the browser performs basic email format validation and shows native email input behavior.
- `src/app/pages/signup/signup.component.ts`
	- `onSubmit()` checks that required fields are present before calling the signup API.
	- when `selectedRole === 'CUSTOMER'`, the code specifically requires `this.form.email`:

```ts
if (this.selectedRole === 'CUSTOMER' && !this.form.email) {
	this.errorMsg = 'Email is required for customers.';
	return;
}
```

This means customer signup is blocked until an email value is entered. The browser-level email field also helps catch invalid formats.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
