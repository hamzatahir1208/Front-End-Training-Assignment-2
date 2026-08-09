$(document).ready(() => {

    let currentStep = 1;
    const maxStep = 4;

    // Animation duration
    const fadeDuration = 300;

    function renderForm(targetStep) {

        if (targetStep === currentStep) {
            return;
        }

        const previousStep = currentStep;

        const $currentForm = $("#step-" + previousStep);
        const $nextForm = $("#step-" + targetStep);

        // Prevent multiple animations from overlapping
        $(".form-step-panel").stop(true, true);

        // Current step image normal

        $("#wizard-t-" + previousStep).find("img").attr("src", "images/steps/step-" + previousStep + ".png");

        // Current form fade out

        $currentForm.stop(true, true).fadeOut(fadeDuration, function () {

            // Current form se active remove
            $(this).removeClass("active");

            // Current step update
            currentStep = targetStep;

            // Buttons show / hide
            if (currentStep === maxStep) {

                $(".finish-btn-li").removeClass("d-none");

                $(".back-btn-li, .continue-btn-li").addClass("d-none");

                $(".actions-ul").removeClass("justify-content-between").addClass("justify-content-center");

            } else {

                $(".finish-btn-li").addClass("d-none");

                $(".back-btn-li, .continue-btn-li").removeClass("d-none");

                $(".actions-ul").removeClass("justify-content-center").addClass("justify-content-between");
            }

            // New form show + fade in

            $nextForm.stop(true, true).addClass("active").hide().fadeIn(fadeDuration);


            // New step image active

            $("#wizard-t-" + currentStep).find("img").attr("src", "images/steps/step-" + currentStep + "-active.png");

        });
    }

    // Header navigation

    $(".steps a").click(function (e) {

        e.preventDefault();

        const targetStep = parseInt(
            $(this).attr("id").split("-").pop()
        );

        // if (validateStep(currentStep)){
            renderForm(targetStep);
        // }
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
            renderForm(currentStep + 1);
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
        } else {
            $input.attr("type", "password");
        }
    });

    // 4. Cart Logic (Step 3)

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


    function calculateTotals() {

        let subtotal = 0;

        // Sum all cart items
        $(".cart-item").each(function () {

            const price = parseFloat($(this).data("price")) || 0;
            const qty = parseInt($(this).find(".qty").val()) || 0;

            subtotal += price * qty;
        });

        // Update subtotal
        $("#summarySubtotal").text("$" + subtotal.toFixed(2));

        // Shipping
        const shipping = parseFloat($("input[name='shipping']:checked").val()) || 0;

        // Service fee
        const service = subtotal > 0 ? 5.60 : 0;

        $("#summaryService").text("$" + service.toFixed(2));

        // Grand total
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
        // Collect personal information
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

        // Collect security password details
        const securityData = {
            newPasswordHashed: "*".repeat($("#newPassword").val().length)
        };

        // Collect order items from cart
        const cartItems = [];
        $(".cart-item").each(function () {
            const itemId = $(this).data("id") || null;
            const name = $(this).find(".product-name").text();
            const qty = parseInt($(this).find(".qty").val()) || 0;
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

        // Collect summary figures
        const orderSummary = {
            subtotal: parseFloat($("#summarySubtotal").text().replace("$", "")) || 0,
            shippingMethod: $("input[name='shipping']:checked").attr("id") === "freeShipping" ? "Free Shipping" : "Local Pickup/Custom",
            shippingCost: parseFloat($("input[name='shipping']:checked").val()) || 0,
            serviceFee: parseFloat($("#summaryService").text().replace("$", "")) || 0,
            grandTotal: parseFloat($("#summaryTotal").text().replace("$", "")) || 0
        };

        // Form final submission payload
        const submitPayload = {
            registrationDetails: personalData,
            securityDetails: securityData,
            cart: cartItems,
            checkoutSummary: orderSummary
        };

        console.log("Payload Data: ", submitPayload);

        // Simulate AJAX POST Request
        $.ajax({
            url: "https://example.com/api/checkout",
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(submitPayload),

            success: function (response) {
                console.log("Data submitted successfully:", response);
                // Reset form inputs
                $("#wizard")[0].reset();

                // Reset Password fields
                $("#wizard input[type='password']").val("");

                // Reset Cart quantities to 1
                $(".qty").val(1);

                renderForm(1);  
            },

            error: function (xhr, status, error) {
                console.error("Submission failed:", error);
                console.log(xhr.responseText);

            }
        });
    };

        // 2. Field Validation Logic
    // ==========================================================================

    function validateStep(step) {
        let isValid = true;

        if (step === 1) {
            const fields = ['firstName', 'lastName', 'email', 'userId', 'country', 'state', 'city', 'phone', 'referenceCoder'];

            fields.forEach(function (fieldId) {
                const $input = $("#" + fieldId);
                const $container = $input.closest(".input-container");
                const val = $input.val().trim();

                if (val === "") {
                    $container.addClass("has-error");
                    $container.find(".invalid-feedback-custom").text(getErrorMessage(fieldId, "required"));
                    isValid = false;
                } else if (fieldId === "email") {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(val)) {
                        $container.addClass("has-error");
                        $container.find(".invalid-feedback-custom").text("Please enter a valid email address.");
                        isValid = false;
                    } else {
                        $container.removeClass("has-error");
                    }
                } else {
                    $container.removeClass("has-error");
                }
            });
        }
        else if (step === 2) {
            const $currPass = $("#currentPassword");
            const $confCurrPass = $("#confirmCurrentPassword");
            const $newPass = $("#newPassword");
            const $confNewPass = $("#confirmNewPassword");

            // Current Password Validation
            if ($currPass.val().trim() === "") {
                $currPass.closest(".input-container").addClass("has-error");
                isValid = false;
            } else {
                $currPass.closest(".input-container").removeClass("has-error");
            }

            // Confirm Current Password Validation
            if ($confCurrPass.val().trim() === "") {
                $confCurrPass.closest(".input-container").addClass("has-error");
                $confCurrPass.closest(".input-container").find(".invalid-feedback-custom").text("Confirming current password is required.");
                isValid = false;
            } else if ($confCurrPass.val().trim() !== $currPass.val().trim()) {
                $confCurrPass.closest(".input-container").addClass("has-error");
                $confCurrPass.closest(".input-container").find(".invalid-feedback-custom").text("Current passwords must match.");
                isValid = false;
            } else {
                $confCurrPass.closest(".input-container").removeClass("has-error");
            }

            // New Password Validation
            if ($newPass.val().trim() === "") {
                $newPass.closest(".input-container").addClass("has-error");
                $newPass.closest(".input-container").find(".invalid-feedback-custom").text("New password is required.");
                isValid = false;
            } else if ($newPass.val().trim().length < 6) {
                $newPass.closest(".input-container").addClass("has-error");
                $newPass.closest(".input-container").find(".invalid-feedback-custom").text("Password must be at least 6 characters.");
                isValid = false;
            } else {
                $newPass.closest(".input-container").removeClass("has-error");
            }

            // Confirm New Password Validation
            if ($confNewPass.val().trim() === "") {
                $confNewPass.closest(".input-container").addClass("has-error");
                $confNewPass.closest(".input-container").find(".invalid-feedback-custom").text("Confirming new password is required.");
                isValid = false;
            } else if ($confNewPass.val().trim() !== $newPass.val().trim()) {
                $confNewPass.closest(".input-container").addClass("has-error");
                $confNewPass.closest(".input-container").find(".invalid-feedback-custom").text("New passwords must match.");
                isValid = false;
            } else {
                $confNewPass.closest(".input-container").removeClass("has-error");
            }
        }

        return isValid;
    }

    // Dynamic error message provider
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

    // Real-time clearing of error styles on input typing
    $("#wizard input").on("input change", function () {
        const $container = $(this).closest(".input-container");
        if ($container.hasClass("has-error")) {
            $container.removeClass("has-error");
        }
    });

});