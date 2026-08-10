import { submitCheckout } from "./services/checkoutService.js";

$(document).ready(() => {

    let currentStep = 1;
    const maxStep = 4;

    const fadeDuration = 300;

    function renderForm(targetStep) {

        if (targetStep === currentStep) {
            return;
        }

        const previousStep = currentStep;

        const $currentForm = $("#step-" + previousStep);
        const $nextForm = $("#step-" + targetStep);

        $("#wizard-t-" + previousStep).find("img").attr("src", "assets/images/steps/step-" + previousStep + ".png");

        currentStep = targetStep;

        $("#wizard-t-" + currentStep).find("img").attr("src", "assets/images/steps/step-" + currentStep + "-active.png");


        $currentForm.stop(true, true).fadeOut(fadeDuration, function () {

            $(this).removeClass("active");

            if (currentStep === maxStep) {

                $(".finish-btn-li").removeClass("d-none");

                $(".back-btn-li, .continue-btn-li").addClass("d-none");

                $(".actions-ul").removeClass("justify-content-between").addClass("justify-content-center");

            } else {

                $(".finish-btn-li").addClass("d-none");

                $(".back-btn-li, .continue-btn-li").removeClass("d-none");

                $(".actions-ul").removeClass("justify-content-center").addClass("justify-content-between");
            }

            $nextForm.stop(true, true).addClass("active").hide().fadeIn(fadeDuration);

        });
    }

    // Header navigation

    $(".steps a").click(function (e) {

        e.preventDefault();

        const targetStep = parseInt(
            $(this).attr("id").split("-").pop()
        );

        if (currentStep == 1) {
            if (validatefeilds()) {
                renderForm(targetStep);
            }
        }
        else {
            renderForm(targetStep);
        }
    });

    // Back button

    $(".back-btn").click(function (e) {

        e.preventDefault();

        if (currentStep > 1) {
            renderForm(currentStep - 1);
        }
    });


    // Continue button

    $(".continue-btn").click(function (e) {

        e.preventDefault();

        if (currentStep < maxStep) {
            if (currentStep == 1) {
                if (validatefeilds()) {
                    renderForm(currentStep + 1);
                }
            } else {
                renderForm(currentStep + 1);
            }
        }
    });


    // Finish button

    $(".finish-btn").click(function (e) {

        e.preventDefault();

        console.log("Form finished!");

        submitWizardForm();

    });

    // Password Visibility Toggle 
    $(".toggle-password").click(function () {
        const $input = $("#referenceCoder");
        const $icon = $(this).find("i");

        if ($input.attr("type") === "password") {
            $input.attr("type", "text");
            $icon.removeClass("zmdi-eye").addClass("zmdi-eye-off");
        } else {
            $input.attr("type", "password");
            $icon.removeClass("zmdi-eye-off").addClass("zmdi-eye");
        }
    });

    // Cart Logic

    // Quantity Increment
    $(document).on("click", ".plus", function () {
        const $input = $(this).siblings(".qty");

        let qty = parseInt($input.val()) || 1;

        qty++;

        $input.val(qty);

        updateItemTotalPrice($(this).closest(".cart-item"), qty);
    });


    // Quantity Decrement
    $(document).on("click", ".minus", function () {
        const $input = $(this).siblings(".qty");

        let qty = parseInt($input.val()) || 1;

        if (qty > 1) {
            qty--;

            $input.val(qty);

            updateItemTotalPrice($(this).closest(".cart-item"), qty);
        }
    });


    // Direct input change
    $(document).on("change", ".qty", function () {
        const $input = $(this);

        let qty = parseInt($input.val()) || 1;

        if (qty < 1) {
            qty = 1;
        }

        $input.val(qty);

        updateItemTotalPrice($input.closest(".cart-item"), qty);
    });


    // Remove Item
    $(document).on("click", ".product-remove a", function (e) {
        e.preventDefault();

        const $row = $(this).closest(".cart-item");

        $row.fadeOut(300, function () {
            $(this).remove();

            if ($("#cartTableBody .cart-item").length === 0) {
                $("#cartTableBody").append(`
                <tr class="cart-item">
                    <td class="product-thumb"></td>
                    <td class="product-detail"></td>
                    <td class="product-quantity text-center py-5 text-muted" data-title="Quantity">
                        Empty
                    </td>
                    <td class="total-price"></td>
                    <td class="product-remove"></td>
                </tr>
            `);
            }
            calculateTotals();
        });
    });


    // Update item total
    function updateItemTotalPrice($row, qty) {

        const priceUnit = parseFloat($row.data("price")) || 0;

        const total = priceUnit * qty;

        $row.find(".total-price span")
            .text("$ " + total.toFixed(2));

        calculateTotals();
    }

    // Sum all cart items
    function calculateTotals() {

        let subtotal = 0;

        $(".cart-item").each(function () {

            const price = parseFloat($(this).data("price")) || 0;
            const qty = parseInt($(this).find(".qty").val()) || 0;

            subtotal += price * qty;
        });

        $("#summarySubtotal").text("$" + subtotal.toFixed(2));

        const shipping = parseFloat($("input[name='shipping']:checked").val()) || 0;

        const service = subtotal > 0 ? parseFloat($("#summaryService").text()) : 0;

        $("#summaryService").text(service.toFixed(2));

        const total = subtotal + shipping + service;

        $("#summaryTotal").text("$" + total.toFixed(2));
    }


    // Shipping change
    $(document).on("change", "input[name='shipping']", function () {
        calculateTotals();
    });


    // Initial load
    $(document).ready(function () {
        calculateTotals();
    });

    function submitWizardForm() {
        const personalData = {
            firstName: $("#firstName").val().trim(),
            lastName: $("#lastName").val().trim(),
            email: $("#email").val().trim(),
            userId: $("#userId").val().trim(),
            country: $("#country").val().trim(),
            state: $("#state").val().trim(),
            city: $("#city").val().trim(),
            phone: $("#phone").val().trim(),
            referenceCoderCode: $("#referenceCoder").val().trim()
        };

        const securityData = {
            currentPassword: $("#currentPassword").val(),
            newPassword: $("#newPassword").val()
        };

        const cartItems = [];
        $(".cart-item").each(function () {
            const itemId = $(this).data("id") || null;
            const name = $(this).find(".product-name").text();
            const qty = parseInt($(this).find(".qty").val()) || 1;
            const priceUnit = parseFloat($(this).find(".price").text()) || 0;
            const total = priceUnit * qty;

            cartItems.push({
                itemId: itemId,
                name: name,
                quantity: qty,
                unitPrice: priceUnit,
                totalPrice: total
            });
        });

        const orderSummary = {
            subtotal: parseFloat($("#summarySubtotal").text().replace("$", "")) || 0,
            shippingMethod: $("input[name='shipping']:checked").attr("id") === "freeShipping" ? "Free Shipping" : "Local Pickup/Custom",
            shippingCost: parseFloat($("input[name='shipping']:checked").val()) || 0,
            serviceFee: parseFloat($("#summaryService").text().replace("$", "")) || 0,
            grandTotal: parseFloat($("#summaryTotal").text().replace("$", "")) || 0
        };

        const submitPayload = {
            registrationDetails: personalData,
            securityDetails: securityData,
            cart: cartItems,
            checkoutSummary: orderSummary
        };

        console.log("Payload Data: ", submitPayload);

        submitCheckout(submitPayload)
            .done(function (response) {

                console.log("Data submitted successfully:", response);

                $("#wizard")[0].reset();

                $("#wizard input[type='password']").val("");

                $(".qty").val(1);

                renderForm(1);
            })
            .fail(function (xhr, status, error) {

                console.error("Submission failed:", error);
                console.log(xhr.responseText);
            });
    };

    // Field Validation Logic

    function validatefeilds() {
        let isValid = true;

        const fields = ['email', 'phone'];

        fields.forEach(function (fieldId) {
            const $input = $("#" + fieldId);
            const $container = $input.closest(".input-container");
            const $wrapper = $container.parent();
            const val = $input.val().trim();

            if (val === "") {
                $container.addClass("has-error");
                $container.find(".invalid-feedback-custom").text(getErrorMessage(fieldId, "required"));
                isValid = false;
            }
            else if (fieldId === "email") {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(val)) {
                    $container.addClass("has-error");
                    $container.next(".invalid-feedback-custom").text("Please enter a valid email address.");
                    isValid = false;
                }
                else {
                    $container.removeClass("has-error");
                }
            }
            else if (fieldId === "phone") {
                const phoneRegex = /^\d{11}$/;

                if (!phoneRegex.test(val)) {
                    $container.addClass("has-error");
                    $container.find(".invalid-feedback-custom").text("Please enter a valid 11-digit phone number.");
                    isValid = false;
                }
            }
            else {
                $container.removeClass("has-error");
            }
        });
        return isValid;
    }

    // error message
    function getErrorMessage(fieldId, type) {
        const messages = {
            firstName: "First name is required.",
            lastName: "Last name is required.",
            email: "Email address is required.",
            userId: "Your User ID is required.",
            country: "Country is required.",
            state: "State is required.",
            city: "City is required.",
            phone: "Phone number is required.",
            referenceCoder: "Reference Coder code is required."
        };
        return messages[fieldId] || "This field is required.";
    }

    // clearing of error
    $("#wizard input").on("input change", function () {
        const $container = $(this).closest(".input-container");
        if ($container.hasClass("has-error")) {
            $container.removeClass("has-error");
        }
    });

});