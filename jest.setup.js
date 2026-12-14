import "@testing-library/jest-dom";
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};
beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});
window.scrollTo = jest.fn();
